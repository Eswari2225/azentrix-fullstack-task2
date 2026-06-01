const express = require('express');
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const ActivityLog = require('../models/ActivityLog');

const router = express.Router();

// GET /api/tasks/logs -> Get last 50 activity log entries
router.get('/logs', protect, async (req, res, next) => {
  try {
    const logs = await ActivityLog.find({})
      .populate('user', 'name')
      .sort({ timestamp: -1 })
      .limit(50);
    return res.status(200).json({ logs });
  } catch (error) {
    next(error);
  }
});

// GET    /api/tasks/   -> Get all tasks (filtered)
router.get('/', protect, getTasks);

// POST   /api/tasks/   -> Create task
router.post('/', protect, createTask);

// PUT    /api/tasks/:id -> Update task
router.put('/:id', protect, updateTask);

// DELETE /api/tasks/:id -> Delete task
router.delete('/:id', protect, deleteTask);

module.exports = router;
