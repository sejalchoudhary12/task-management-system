// ─────────────────────────────────────────────
// models/User.js  →  User Schema (Blueprint)
// ─────────────────────────────────────────────

// mongoose.Schema defines the SHAPE of a document in MongoDB
// Think of it like: "Every user document MUST have these fields"
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'], // Validation: field cannot be empty
      trim: true,                            // Removes extra spaces automatically
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,   // No two users can have the same email
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      // We will NEVER store raw password — only hashed version
    },

    role: {
      type: String,
      enum: ['admin', 'user'], // Only these two values are allowed
      default: 'user',         // If role not provided, set to 'user'
    },

    isActive: {
      type: Boolean,
      default: true, // Admin can deactivate a user without deleting
    },
  },
  {
    timestamps: true,
    // timestamps: true automatically adds two fields:
    // createdAt → when the user registered
    // updatedAt → when user data was last changed
  }
);

// mongoose.model('User', userSchema)
// 'User' → this becomes the MongoDB collection name (stored as 'users')
// userSchema → the rules defined above
module.exports = mongoose.model('User', userSchema);
