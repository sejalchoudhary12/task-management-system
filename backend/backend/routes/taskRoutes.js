// ─────────────────────────────────────────────
// routes/taskRoutes.js
// ─────────────────────────────────────────────

const express = require('express');
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// All task routes require login (protect applies to ALL routes below)
// router.use(protect) means: apply protect to every route in this file
// router.use(protect);

// Routes accessible by ALL logged-in users (admin + regular user)
router.get('/', getTasks);              // GET  /api/task
router.get('/:id', getTaskById);        // GET  /api/task/:id
router.patch('/:id/status', updateTaskStatus); // PATCH /api/task/:id/status

// Admin only routes
router.post('/',  adminOnly , createTask);  // POST   /api/task
router.put('/:id', adminOnly ,  updateTask);  // PUT    /api/task/:id
router.delete('/:id',adminOnly , deleteTask); // DELETE /api/task/:id

module.exports = router;
