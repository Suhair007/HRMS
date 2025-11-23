const { Employee, Team } = require('../models');
const { createLog } = require('../utils/logger');

/**
 * Get all employees for the organisation
 */
async function listEmployees(req, res, next) {
  try {
    const { orgId } = req.user;

    const employees = await Employee.findAll({
      where: { organisation_id: orgId },
      include: [
        {
          model: Team,
          as: 'teams',
          through: { attributes: ['assigned_at'] },
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json(employees);
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single employee by ID
 */
async function getEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const { orgId } = req.user;

    const employee = await Employee.findOne({
      where: { id, organisation_id: orgId },
      include: [
        {
          model: Team,
          as: 'teams',
          through: { attributes: ['assigned_at'] },
        },
      ],
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new employee
 */
async function createEmployee(req, res, next) {
  try {
    const { orgId, userId } = req.user;
    const { first_name, last_name, email, phone } = req.body;

    const employee = await Employee.create({
      organisation_id: orgId,
      first_name,
      last_name,
      email,
      phone,
    });

    // Log the action
    await createLog(orgId, userId, 'employee_created', {
      employeeId: employee.id,
      firstName: employee.first_name,
      lastName: employee.last_name,
      email: employee.email,
    });

    res.status(201).json(employee);
  } catch (error) {
    next(error);
  }
}

/**
 * Update an employee
 */
async function updateEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const { orgId, userId } = req.user;
    const { first_name, last_name, email, phone } = req.body;

    const employee = await Employee.findOne({
      where: { id, organisation_id: orgId },
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Update employee
    await employee.update({
      first_name: first_name !== undefined ? first_name : employee.first_name,
      last_name: last_name !== undefined ? last_name : employee.last_name,
      email: email !== undefined ? email : employee.email,
      phone: phone !== undefined ? phone : employee.phone,
    });

    // Log the action
    await createLog(orgId, userId, 'employee_updated', {
      employeeId: employee.id,
      changes: { first_name, last_name, email, phone },
    });

    res.json(employee);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete an employee
 */
async function deleteEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const { orgId, userId } = req.user;

    const employee = await Employee.findOne({
      where: { id, organisation_id: orgId },
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const employeeData = {
      id: employee.id,
      firstName: employee.first_name,
      lastName: employee.last_name,
    };

    await employee.destroy();

    // Log the action
    await createLog(orgId, userId, 'employee_deleted', {
      employeeId: employeeData.id,
      firstName: employeeData.firstName,
      lastName: employeeData.lastName,
    });

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};


