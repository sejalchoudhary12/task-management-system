// ─────────────────────────────────────────────
// routes/authRoutes.js
// ─────────────────────────────────────────────

// WHAT ARE ROUTES?
// Routes define: "When THIS URL is hit with THIS HTTP method → run THIS function"
// Routes sit between server.js and controllers
// server.js mounts the router at a base path (e.g. /api/auth)
// Router then handles the rest of the path (e.g. /login → /api/auth/login)

const express = require('express');
const router = express.Router(); // Creates a mini-app for these routes

const {
  register,
  login,
  getMe,
  getAllUsers,
  deactivateUser,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// Public routes (no token required)
router.post('/register', register); // POST /api/auth/register
router.post('/login',    login);    // POST /api/auth/login

// Protected routes (token required)
router.get('/me', protect, getMe);  // GET /api/auth/me

// Admin only routes (token + admin role required)
// protect runs first → adminOnly runs second
router.get('/users',               protect, adminOnly, getAllUsers);
router.put('/users/:id/deactivate', protect, adminOnly, deactivateUser);

module.exports = router;
