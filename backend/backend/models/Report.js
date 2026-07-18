// ─────────────────────────────────────────────
// models/Report.js  →  Report Schema
// ─────────────────────────────────────────────

const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Report title is required'],
      trim: true,
    },

    // type of report: daily summary, weekly, task-wise, user-wise etc.
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'custom'],
      default: 'daily',
    },

    // Summary data stored as a flexible object
    // Mixed type means it can hold any shape of data
    data: {
      type: mongoose.Schema.Types.Mixed,
    },

    // Date range for the report
    fromDate: { type: Date },
    toDate:   { type: Date },

    // Who generated this report
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
