const ActivityLog = require('../models/ActivityLog');
const { emitToBoard } = require('../socket/socketHandler');

/**
 * createLog - Persist an activity log entry and broadcast it via Socket.IO
 * @param {Object} opts
 * @param {import('socket.io').Server} opts.io
 * @param {{ id: string, name: string }} opts.user
 * @param {string} opts.action  e.g. 'created' | 'updated' | 'deleted' | 'moved'
 * @param {string} opts.taskTitle
 * @param {string} [opts.details]
 */
const createLog = async ({ io, user, action, taskTitle, details = '' }) => {
  try {
    const log = await ActivityLog.create({
      user: user?.id || null,
      userName: user?.name || 'Unknown',
      action,
      taskTitle,
      details,
    });

    emitToBoard(io, 'activity:new', log.toObject());

    return log;
  } catch (err) {
    // Non-critical – log to console but don't crash the request
    console.error('⚠️  Failed to create activity log:', err.message);
  }
};

module.exports = { createLog };
