const { Log } = require('../models');

/**
 * Create a log entry
 * @param {number} organisationId - Organisation ID
 * @param {number} userId - User ID
 * @param {string} action - Action name (e.g., 'employee_created', 'login')
 * @param {object} meta - Additional metadata (optional)
 */
async function createLog(organisationId, userId, action, meta = {}) {
  try {
    await Log.create({
      organisation_id: organisationId,
      user_id: userId,
      action,
      meta,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Failed to create log entry:', error);
    // Don't throw - logging failures shouldn't break the application
  }
}

module.exports = { createLog };


