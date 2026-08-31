const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateTask, validateTaskId } = require('../middleware/validationMiddleware');

// All task routes are protected by authMiddleware
router.use(authMiddleware);

// GET /api/tasks - Retrieve all tasks belonging to authenticated user
router.get('/', getTasks);

// GET /api/tasks/:id - Retrieve single task by ID
router.get('/:id', validateTaskId, getTaskById);

// POST /api/tasks - Create a new task
router.post('/', validateTask, createTask);

// PUT /api/tasks/:id - Update an existing task
router.put('/:id', validateTaskId, validateTask, updateTask);

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', validateTaskId, deleteTask);

module.exports = router;
