// ─────────────────────────────────────────────
// controllers/authController.js
// ─────────────────────────────────────────────
 
// WHAT IS A CONTROLLER?
// A controller is the function that actually HANDLES the request.
// It reads the data (req.body), does the work, and sends back a response (res.json).
// Route → Middleware → Controller → Response
 
const User = require('../models/User');
const bcrypt = require('bcryptjs'); // For hashing passwords
const jwt = require('jsonwebtoken'); // For creating tokens
 
// ─── Helper: Generate JWT Token ───────────────
// This function creates a token that contains the user's ID
// Token = encrypted string that proves "this person is user with ID xyz"
const generateToken = (id) => {
  return jwt.sign(
    { id },                          // PAYLOAD: data stored inside the token
    process.env.JWT_SECRET,          // SECRET KEY: used to sign & verify
    { expiresIn: process.env.JWT_EXPIRE } // TOKEN EXPIRY: e.g. '7d'
  );
};
 
// ─── REGISTER ─────────────────────────────────
// POST /api/auth/register
// Body: { name, email, password, role }
exports.register = async (req, res) => {
  
  try {
    const { name, email, password, role ,adminInviteToken} = req.body;
 

    let userRole = 'user';

// Agar admin token diya hai to validate karo
if (adminInviteToken) {
  if (adminInviteToken === process.env.ADMIN_TOKEN) {
    userRole = 'admin';
  } else {
    return res.status(400).json({ message: 'Invalid admin invite token' });
  }
}
    // 1. Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }
 
    // 2. Hash the password
    // bcrypt.hash(password, saltRounds)
    // saltRounds = 10 means "apply the hashing algorithm 2^10 = 1024 times"
    // This makes it very slow to brute-force crack
    // "password123" → "$2b$10$Kd3X..."  (always different even for same password!)
    const hashedPassword = await bcrypt.hash(password, 10);
 
    // 3. Create user in DB
    const user = await User.create({
      name,
      email,
      password: hashedPassword, // Store HASH, never plain text
      role: userRole,     // Default to 'user' if not provided
    });
 
    // 4. Generate token for immediate login after registration
    const token = generateToken(user._id);
 
    // 5. Send response
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      // Notice: we do NOT send the password back, not even the hash
    });
 
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── LOGIN ────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
 
    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
      // NOTE: we say "email or password" — not "email not found"
      // This prevents hackers from knowing which emails are registered
    }
 
    // 2. Compare the entered password with stored hash
    // bcrypt.compare("password123", "$2b$10$Kd3X...") → true or false
    // It re-hashes the entered password and compares — you can't "decrypt" a hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
 
    // 3. Check if account is active
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact admin.' });
    }
 
    // 4. Generate token
    const token = generateToken(user._id);
 
    // 5. Send response
    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
 
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── GET MY PROFILE ───────────────────────────
// GET /api/auth/me
// Requires: protect middleware (token required)
exports.getMe = async (req, res) => {
  try {
    // req.user was already set by the protect middleware
    // We don't need to query DB again — user is already in req.user
    res.status(200).json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── GET ALL USERS (Admin only) ───────────────
// GET /api/auth/users
exports.getAllUsers = async (req, res) => {
  try {
    // Find all users but exclude passwords
    const users = await User.find().select('-password');
    res.status(200).json({ count: users.length, users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── DEACTIVATE USER (Admin only) ─────────────
// PUT /api/auth/users/:id/deactivate
exports.deactivateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true } // Return the UPDATED document, not the old one
    ).select('-password');
 
    if (!user) return res.status(404).json({ message: 'User not found' });
 
    res.status(200).json({ message: 'User deactivated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};