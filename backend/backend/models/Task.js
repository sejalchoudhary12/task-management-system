// ─────────────────────────────────────────────
// models/Task.js  →  Task Schema (Blueprint)
// ─────────────────────────────────────────────

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending',
    },

    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },

    dueDate: {
      type: Date, // Stores as a proper date so you can sort, filter, compare
    },

    // ─── Relationships (References to other collections) ───

    // assignedTo: which USER is responsible for this task
    // mongoose.Schema.Types.ObjectId → stores the _id of a User document
    // ref: 'User' → tells mongoose "this ID belongs to the User collection"
    // This is like a FOREIGN KEY in SQL
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // createdBy: which ADMIN created this task
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
