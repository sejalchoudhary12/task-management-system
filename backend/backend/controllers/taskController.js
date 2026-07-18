// ─────────────────────────────────────────────
// controllers/taskController.js
// ─────────────────────────────────────────────
 
const Task = require('../models/Task');
 
// ─── CREATE TASK ──────────────────────────────
// POST /api/task
// Admin only
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, assignedTo } = req.body;
 
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      assignedTo,
      createdBy: req.user._id ||"123", // Admin's ID from the JWT token (set by protect middleware)
    });
 
    // .populate() replaces the ObjectId with actual user data
    // Instead of: { assignedTo: "64abc123..." }
    // You get:    { assignedTo: { _id: "64abc123...", name: "John", email: "john@..." } }
    const populated = await task.populate('assignedTo', 'name email');
 
    res.status(201).json({ message: 'Task created', task: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── GET ALL TASKS ────────────────────────────
// GET /api/task
// Admin → sees ALL tasks
// User  → sees only tasks assigned to them
exports.getTasks = async (req, res) => {
  try {
    // Build query based on role
    // Admin sees everything; regular user sees only their tasks
    // const query = req.user.role === 'admin'
    const role=req.user?.role||admin;
    const userId=req.user?._id||"123";
    const query=role==='admin'
          ? {}                              // Empty filter = get everything
      : { assignedTo: req.user._id };   // Filter by logged-in user's ID
 
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')   // Replace assignedTo ID with user info
      .populate('createdBy', 'name')          // Replace createdBy ID with admin name
      .sort({ createdAt: -1 });               // Newest tasks first
 
    res.status(200).json({ count: tasks.length, tasks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── GET SINGLE TASK ──────────────────────────
// GET /api/task/:id
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');
 
    if (!task) return res.status(404).json({ message: 'Task not found' });
 
    // Non-admin can only view their own assigned tasks

    if (
      role !== 'admin' &&
      task.assignedTo?._id.toString() !== userId.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }
 
    res.status(200).json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── UPDATE TASK ──────────────────────────────
// PUT /api/task/:id
// Admin only
exports.updateTask = async (req, res) => {
  try {
    // findByIdAndUpdate(id, newData, options)
    // { new: true }       → return the updated document
    // { runValidators: true } → run schema validators on update too
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');
 
    if (!task) return res.status(404).json({ message: 'Task not found' });
 
    res.status(200).json({ message: 'Task updated', task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── UPDATE TASK STATUS (User can do this) ────
// PATCH /api/task/:id/status
// User can only change status of their own task
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
 
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
 
    // User can only update their own assigned tasks
    if (
      req.user.role !== 'admin' &&
      task.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You can only update your own tasks' });
    }
 
    task.status = status;
    await task.save(); // .save() triggers validators; findByIdAndUpdate skips some
 
    res.status(200).json({ message: 'Status updated', task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── DELETE TASK ──────────────────────────────
// DELETE /api/task/:id
// Admin only
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
 
    if (!task) return res.status(404).json({ message: 'Task not found' });
 
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};