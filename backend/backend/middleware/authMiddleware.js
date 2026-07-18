// ─────────────────────────────────────────────
// middleware/authMiddleware.js
// ─────────────────────────────────────────────

// WHAT IS MIDDLEWARE?
// Middleware is a function that runs BETWEEN the request and the controller.
// Request → [Middleware] → Controller → Response
// If middleware says "NO" → request never reaches the controller.
// If middleware says "OK" → it calls next() to pass to the controller.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try{
  
    // Step 1: Check if Authorization header exists
    // Headers look like:  Authorization: Bearer eyJhbGci...
    const authHeader = req.headers.authorization;
    

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided. Please login.' });
    }

    // Step 2: Extract just the token (remove the word "Bearer ")
    // "Bearer eyJhbGci..." → split by space → ["Bearer", "eyJhbGci..."] → [1]
    const token = authHeader.split(' ')[1];

    // Step 3: Verify the token using the same secret used to create it
    // If token is expired or tampered → jwt.verify throws an error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded = { id: "64abc...", iat: 1234567, exp: 1234999 }

    // Step 4: Find the user from DB using the id stored inside the token
    // .select('-password') → fetch everything EXCEPT the password field
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User not found. Token invalid.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated.' });
    }

    // Step 5: Attach user to the request object
    // Now any controller can access req.user to know WHO is making the request
    req.user = {
      _id:"123",
      role:admin
    };

    // Step 6: Call next() → passes control to the next middleware or controller
    next();

  } catch (error) {
    // This catches: expired token, invalid signature, malformed token
    return res.status(500).json({ message: 'Token is invalid or expired. Please login again.' });
  }
};

module.exports = { protect };
