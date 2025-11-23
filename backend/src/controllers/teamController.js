const { Team, Employee, EmployeeTeam } = require('../models');
const { createLog } = require('../utils/logger');

/**
 * Get all teams for the organisation
 */
async function listTeams(req, res, next) {
  try {
    const { orgId } = req.user;

    const teams = await Team.findAll({
      where: { organisation_id: orgId },
      include: [
        {
          model: Employee,
          as: 'employees',
          through: { attributes: ['assigned_at'] },
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json(teams);
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single team by ID
 */
async function getTeam(req, res, next) {
  try {
    const { id } = req.params;
    const { orgId } = req.user;

    const team = await Team.findOne({
      where: { id, organisation_id: orgId },
      include: [
        {
          model: Employee,
          as: 'employees',
          through: { attributes: ['assigned_at'] },
        },
      ],
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(team);
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new team
 */
async function createTeam(req, res, next) {
  try {
    const { orgId, userId } = req.user;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const team = await Team.create({
      organisation_id: orgId,
      name,
      description,
    });

    // Log the action
    await createLog(orgId, userId, 'team_created', {
      teamId: team.id,
      teamName: team.name,
    });

    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
}

/**
 * Update a team
 */
async function updateTeam(req, res, next) {
  try {
    const { id } = req.params;
    const { orgId, userId } = req.user;
    const { name, description } = req.body;

    const team = await Team.findOne({
      where: { id, organisation_id: orgId },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Update team
    await team.update({
      name: name !== undefined ? name : team.name,
      description: description !== undefined ? description : team.description,
    });

    // Log the action
    await createLog(orgId, userId, 'team_updated', {
      teamId: team.id,
      changes: { name, description },
    });

    res.json(team);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a team
 */
async function deleteTeam(req, res, next) {
  try {
    const { id } = req.params;
    const { orgId, userId } = req.user;

    const team = await Team.findOne({
      where: { id, organisation_id: orgId },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    const teamData = {
      id: team.id,
      name: team.name,
    };

    await team.destroy();

    // Log the action
    await createLog(orgId, userId, 'team_deleted', {
      teamId: teamData.id,
      teamName: teamData.name,
    });

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    next(error);
  }
}

/**
 * Assign employee(s) to a team
 */
async function assignEmployeesToTeam(req, res, next) {
  try {
    const { teamId } = req.params;
    const { orgId, userId } = req.user;
    const { employeeId, employeeIds } = req.body;

    // Support both single and batch assignment
    const idsToAssign = employeeIds || (employeeId ? [employeeId] : []);

    if (idsToAssign.length === 0) {
      return res.status(400).json({ message: 'No employee IDs provided' });
    }

    // Verify team belongs to organisation
    const team = await Team.findOne({
      where: { id: teamId, organisation_id: orgId },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Verify all employees belong to organisation
    const employees = await Employee.findAll({
      where: {
        id: idsToAssign,
        organisation_id: orgId,
      },
    });

    if (employees.length !== idsToAssign.length) {
      return res.status(400).json({
        message: 'Some employees not found or do not belong to your organisation',
      });
    }

    // Create assignments (skip if already exists)
    const assignments = [];
    for (const empId of idsToAssign) {
      const [assignment, created] = await EmployeeTeam.findOrCreate({
        where: {
          employee_id: empId,
          team_id: teamId,
        },
        defaults: {
          employee_id: empId,
          team_id: teamId,
        },
      });

      if (created) {
        assignments.push(assignment);
      }
    }

    // Log the action
    await createLog(orgId, userId, 'assigned_employee_to_team', {
      teamId,
      employeeIds: idsToAssign,
      assignedCount: assignments.length,
    });

    res.json({
      message: `${assignments.length} employee(s) assigned to team`,
      assignments,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Unassign an employee from a team
 */
async function unassignEmployeeFromTeam(req, res, next) {
  try {
    const { teamId } = req.params;
    const { orgId, userId } = req.user;
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    // Verify team belongs to organisation
    const team = await Team.findOne({
      where: { id: teamId, organisation_id: orgId },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Verify employee belongs to organisation
    const employee = await Employee.findOne({
      where: { id: employeeId, organisation_id: orgId },
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Remove assignment
    const deleted = await EmployeeTeam.destroy({
      where: {
        employee_id: employeeId,
        team_id: teamId,
      },
    });

    if (deleted === 0) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Log the action
    await createLog(orgId, userId, 'unassigned_employee_from_team', {
      teamId,
      employeeId,
    });

    res.json({ message: 'Employee unassigned from team successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listTeams,
  getTeam,
  createTeam,
  updateTeam,
  deleteTeam,
  assignEmployeesToTeam,
  unassignEmployeeFromTeam,
};


