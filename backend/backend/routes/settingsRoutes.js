// ─────────────────────────────────────────────
// routes/settingsRoutes.js
// ─────────────────────────────────────────────

const express = require('express');
const router = express.Router();

const {
  getSettings,
  updateSettings,
} = require('../controllers/settingsController');

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.get('/',  protect, getSettings);              // GET /api/settings  → any logged in user
router.put('/',  protect, adminOnly, updateSettings); // PUT /api/settings  → admin only

module.exports = router;
