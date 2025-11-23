const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const {
  listTeams,
  getTeam,
  createTeam,
  updateTeam,
  deleteTeam,
  assignEmployeesToTeam,
  unassignEmployeeFromTeam,
} = require('../controllers/teamController');

// All routes require authentication
router.use(authMiddleware);

router.get('/', listTeams);
router.post('/', createTeam);

// Team assignment routes (must come before /:id route)
router.post('/:teamId/assign', assignEmployeesToTeam);
router.delete('/:teamId/unassign', unassignEmployeeFromTeam);

// Team CRUD routes
router.get('/:id', getTeam);
router.put('/:id', updateTeam);
router.delete('/:id', deleteTeam);

module.exports = router;

