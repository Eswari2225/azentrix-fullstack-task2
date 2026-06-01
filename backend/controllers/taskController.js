const Task = require('../models/Task');
const { createLog } = require('../services/logService');
const { emitToBoard } = require('../socket/socketHandler');

// ------------------------------------------------------------------ //
// @desc    Get tasks (with filtering, pagination, populate)
// @route   GET /api/tasks
// @access  Private
// ------------------------------------------------------------------ //
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, assignee, search, dueBefore, dueAfter, page = 1, limit = 20 } = req.query;

    const filter = {};

    // Role-based scope
    if (req.user.role !== 'admin') {
      filter.$or = [{ assignee: req.user.id }, { createdBy: req.user.id }];
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;

    if (search) {
      const regex = new RegExp(search, 'i');
      const searchCond = { $or: [{ title: regex }, { description: regex }] };
      // Merge with existing $or if present
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, searchCond];
        delete filter.$or;
      } else {
        Object.assign(filter, searchCond);
      }
    }

    if (dueBefore || dueAfter) {
      filter.dueDate = {};
      if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
      if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignee', 'name email')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Task.countDocuments(filter),
    ]);

    return res.status(200).json({
      tasks,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
// ------------------------------------------------------------------ //
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assignee } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || '',
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate || undefined,
      assignee: assignee || null,
      createdBy: req.user.id,
    });

    const populated = await task.populate([
      { path: 'assignee', select: 'name email' },
      { path: 'createdBy', select: 'name email' },
    ]);

    const io = req.app.get('io');
    emitToBoard(io, 'task:created', populated.toObject());

    await createLog({
      io,
      user: req.user,
      action: 'created',
      taskTitle: task.title,
      details: `Status: ${task.status}, Priority: ${task.priority}`,
    });

    return res.status(201).json({ task: populated });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
// ------------------------------------------------------------------ //
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Members can only update tasks they created
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: You can only edit your own tasks' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignee'];
    const changes = [];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (task[field]?.toString() !== req.body[field]?.toString()) {
          changes.push(`${field}: ${task[field] ?? 'none'} → ${req.body[field]}`);
        }
        task[field] = req.body[field];
      }
    });

    const updated = await task.save();
    await updated.populate([
      { path: 'assignee', select: 'name email' },
      { path: 'createdBy', select: 'name email' },
    ]);

    const io = req.app.get('io');
    emitToBoard(io, 'task:updated', updated.toObject());

    await createLog({
      io,
      user: req.user,
      action: 'updated',
      taskTitle: updated.title,
      details: changes.join(', ') || 'No field changes recorded',
    });

    return res.status(200).json({ task: updated });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
// ------------------------------------------------------------------ //
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Members can only delete tasks they created
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: You can only delete your own tasks' });
    }

    const taskTitle = task.title;
    const taskId = task._id.toString();

    await task.deleteOne();

    const io = req.app.get('io');
    emitToBoard(io, 'task:deleted', { _id: taskId });

    await createLog({
      io,
      user: req.user,
      action: 'deleted',
      taskTitle,
      details: `Task "${taskTitle}" was permanently deleted`,
    });

    return res.status(200).json({ message: 'Task deleted successfully', _id: taskId });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
