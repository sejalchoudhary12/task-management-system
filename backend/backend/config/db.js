// ─────────────────────────────────────────────
// config/db.js  →  MongoDB Connection
// ─────────────────────────────────────────────

// mongoose is the library that lets Node.js talk to MongoDB
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // mongoose.connect() opens the connection
    // process.env.MONGO_URI reads the value from .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1); // Stop the server if DB connection fails
  }
};

module.exports = connectDB;
