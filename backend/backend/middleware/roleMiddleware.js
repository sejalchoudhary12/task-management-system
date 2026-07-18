// ─────────────────────────────────────────────
// middleware/roleMiddleware.js
// ─────────────────────────────────────────────

// WHAT IS THIS?
// authMiddleware checks: "Are you logged in?"
// roleMiddleware checks:  "Are you allowed to do THIS action?"
//
// protect runs FIRST → attaches req.user
// adminOnly runs SECOND → checks req.user.role

const adminOnly = (req, res, next) => {
  // req.user was attached by the protect middleware before this runs
  if (req.user && req.user.role === 'admin') {
    next(); // User is admin → allow access
  } else {
    // User is logged in but NOT an admin
    res.status(403).json({
      message: 'Access denied. Admin only.',
      // 403 = Forbidden (you are authenticated, but not authorized)
      // 401 = Unauthorized (you are not even logged in)
    });
  }
};

// You could also make a more flexible version for multiple roles:
const authorizeRoles = (...roles) => {
  // roles = ['admin', 'manager'] for example
  return (req, res, next) => {
    if (roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ message: `Access denied. Required role: ${roles.join(' or ')}` });
    }
  };
};

module.exports = { adminOnly, authorizeRoles };
