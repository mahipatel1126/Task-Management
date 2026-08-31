const mongoose = require('mongoose');
const Task = require('../models/Task');

// In-memory fallback tasks for testing when MongoDB is offline
let memoryTasks = [
  {
    _id: '64b000000000000000000001',
    id: '64b000000000000000000001',
    title: 'Learn Express Authentication & Middleware',
    description: 'Understand JWT tokens, password hashing with bcrypt, and auth middleware pipeline',
    completed: true,
    priority: 'high',
    user: '64b000000000000000000000',
    createdAt: new Date().toISOString()
  }
];

// @desc    Get all tasks for the logged in user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { search, completed, priority } = req.query;

    if (mongoose.connection.readyState === 1) {
      const filter = { user: userId };

      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      if (completed !== undefined) {
        filter.completed = completed === 'true';
      }

      if (priority) {
        filter.priority = priority.toLowerCase();
      }

      const tasks = await Task.find(filter).sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: tasks.length,
        data: tasks
      });
    }

    // Fallback: In-memory store
    let userTasks = memoryTasks.filter((t) => String(t.user) === String(userId));

    if (search) {
      const q = search.toLowerCase();
      userTasks = userTasks.filter(
        (t) => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q))
      );
    }

    if (completed !== undefined) {
      const isCompleted = completed === 'true';
      userTasks = userTasks.filter((t) => t.completed === isCompleted);
    }

    if (priority) {
      userTasks = userTasks.filter((t) => t.priority === priority.toLowerCase());
    }

    res.status(200).json({
      success: true,
      count: userTasks.length,
      data: userTasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID (User-specific)
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const taskId = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const task = await Task.findOne({ _id: taskId, user: userId });

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found or you do not have permission to view it'
        });
      }

      return res.status(200).json({
        success: true,
        data: task
      });
    }

    // Fallback: In-memory store
    const task = memoryTasks.find(
      (t) => (t._id === taskId || t.id === taskId) && String(t.user) === String(userId)
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to view it'
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task for the logged in user
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, description, priority, completed } = req.body;

    if (mongoose.connection.readyState === 1) {
      const newTask = await Task.create({
        title,
        description: description || '',
        priority: priority || 'medium',
        completed: Boolean(completed),
        user: userId
      });

      return res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: newTask
      });
    }

    // Fallback: In-memory store
    const newId = new mongoose.Types.ObjectId().toString();
    const newTask = {
      _id: newId,
      id: newId,
      title,
      description: description || '',
      priority: priority || 'medium',
      completed: Boolean(completed),
      user: userId,
      createdAt: new Date().toISOString()
    };
    memoryTasks.unshift(newTask);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing task (User-specific)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const taskId = req.params.id;
    const { title, description, priority, completed } = req.body;

    if (mongoose.connection.readyState === 1) {
      const task = await Task.findOne({ _id: taskId, user: userId });

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found or you do not have permission to update it'
        });
      }

      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (priority !== undefined) task.priority = priority;
      if (completed !== undefined) task.completed = Boolean(completed);

      const updatedTask = await task.save();

      return res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: updatedTask
      });
    }

    // Fallback: In-memory store
    const taskIndex = memoryTasks.findIndex(
      (t) => (t._id === taskId || t.id === taskId) && String(t.user) === String(userId)
    );

    if (taskIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to update it'
      });
    }

    const existingTask = memoryTasks[taskIndex];
    const updatedTask = {
      ...existingTask,
      title: title !== undefined ? title : existingTask.title,
      description: description !== undefined ? description : existingTask.description,
      priority: priority !== undefined ? priority : existingTask.priority,
      completed: completed !== undefined ? Boolean(completed) : existingTask.completed,
      updatedAt: new Date().toISOString()
    };
    memoryTasks[taskIndex] = updatedTask;

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task (User-specific)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const taskId = req.params.id;

    if (mongoose.connection.readyState === 1) {
      const task = await Task.findOneAndDelete({ _id: taskId, user: userId });

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found or you do not have permission to delete it'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
        data: task
      });
    }

    // Fallback: In-memory store
    const taskIndex = memoryTasks.findIndex(
      (t) => (t._id === taskId || t.id === taskId) && String(t.user) === String(userId)
    );

    if (taskIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to delete it'
      });
    }

    const deletedTask = memoryTasks.splice(taskIndex, 1)[0];

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: deletedTask
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  memoryTasks
};
