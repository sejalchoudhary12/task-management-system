// ─────────────────────────────────────────────
// routes/reportRoutes.js
// ─────────────────────────────────────────────
 
const express = require('express');
const router = express.Router();
 
const {
  getTaskSummary,
  getUserReport,
  saveReport,
  getReports,
} = require('../controllers/reportController');
 
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');
 
// All report routes are admin only
router.use(protect, adminOnly);
 
router.get('/summary', getTaskSummary); // GET  /api/report/summary
router.get('/users',   getUserReport);  // GET  /api/report/users
router.get('/',        getReports);     // GET  /api/report
router.post('/',       saveReport);     // POST /api/report
 
module.exports = router;
 