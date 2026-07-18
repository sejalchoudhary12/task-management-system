// ─────────────────────────────────────────────
// models/Settings.js  →  App Settings Schema
// ─────────────────────────────────────────────

const mongoose = require('mongoose');

// Settings is a SINGLETON — only ONE settings document exists for the whole app
// Admin can update it; users can read it
const settingsSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      default: 'Task Manager',
    },

    allowUserRegistration: {
      type: Boolean,
      default: true, // Admin can turn off public registration
    },

    maxTasksPerUser: {
      type: Number,
      default: 50, // Limit how many tasks one user can have
    },

    defaultTaskPriority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },

    // Only one settings document should ever exist
    // This field helps enforce that (used in upsert operations)
    isSingleton: {
      type: Boolean,
      default: true,
      unique: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
