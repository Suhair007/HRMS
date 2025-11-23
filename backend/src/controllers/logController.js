const { Log, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Get logs for the organisation
 */
async function getLogs(req, res, next) {
  try {
    const { orgId } = req.user;
    const { userId, action, startDate, endDate, limit = 100 } = req.query;

    // Build where clause
    const where = {
      organisation_id: orgId,
    };

    if (userId) {
      where.user_id = userId;
    }

    if (action) {
      where.action = action;
    }

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.timestamp[Op.lte] = new Date(endDate);
      }
    }

    const logs = await Log.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'name'],
        },
      ],
      order: [['timestamp', 'DESC']],
      limit: parseInt(limit),
    });

    res.json(logs);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getLogs,
};


