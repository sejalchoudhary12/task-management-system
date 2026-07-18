// ─────────────────────────────────────────────
// controllers/reportController.js
// ─────────────────────────────────────────────

const Task = require('../models/Task');
const User = require('../models/User');
const Report = require('../models/Report');

// ─── GET TASK SUMMARY REPORT ──────────────────
// GET /api/report/summary
// Admin only — shows overall task statistics
exports.getTaskSummary = async (req, res) => {
  try {
    // countDocuments(filter) counts how many documents match the filter
    const totalTasks     = await Task.countDocuments();
    const pendingTasks   = await Task.countDocuments({ status: 'pending' });
    const inProgressTask = await Task.countDocuments({ status: 'in-progress' });
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const totalUsers     = await User.countDocuments({ role: 'user' });

    res.status(200).json({
      summary: {
        totalTasks,
        pendingTasks,
        inProgressTask,
        completedTasks,
        totalUsers,
        completionRate: totalTasks > 0
          ? ((completedTasks / totalTasks) * 100).toFixed(1) + '%'
          : '0%',
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET USER-WISE REPORT ─────────────────────
// GET /api/report/users
// Admin only — shows tasks per user
exports.getUserReport = async (req, res) => {
  try {
    // MongoDB Aggregation Pipeline
    // Think of it like: process data step by step through "stages"
    const report = await Task.aggregate([
      // Stage 1: $group — group tasks BY assignedTo user
      {
        $group: {
          _id: '$assignedTo',      // Group key: each unique user ID
          totalTasks: { $sum: 1 }, // Count tasks: add 1 for each document
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            // $cond = if/else: if status === 'completed' → add 1, else add 0
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
        },
      },
      // Stage 2: $lookup — JOIN with the users collection (like SQL JOIN)
      {
        $lookup: {
          from: 'users',      // The collection to join with
          localField: '_id',  // Field in Task (the grouped _id = assignedTo)
          foreignField: '_id',// Field in User collection
          as: 'userInfo',     // Store result in this field
        },
      },
      // Stage 3: $unwind — $lookup returns an array, unwind makes it an object
      { $unwind: { path: '$userInfo', preserveNullAndEmptyArrays: true } },
      // Stage 4: $project — shape the final output (like SELECT in SQL)
      {
        $project: {
          _id: 0,
          userName: '$userInfo.name',
          userEmail: '$userInfo.email',
          totalTasks: 1,
          completed: 1,
          pending: 1,
        },
      },
    ]);

    res.status(200).json({ userReport: report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── SAVE REPORT ──────────────────────────────
// POST /api/report
// Admin only
exports.saveReport = async (req, res) => {
  try {
    const { title, type, data, fromDate, toDate } = req.body;

    const report = await Report.create({
      title,
      type,
      data,
      fromDate,
      toDate,
      generatedBy: req.user._id,
    });

    res.status(201).json({ message: 'Report saved', report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET ALL SAVED REPORTS ────────────────────
// GET /api/report
exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('generatedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: reports.length, reports });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
