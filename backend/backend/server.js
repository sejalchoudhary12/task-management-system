


const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const authRoutes=require("./routes/authRoutes");
const cors = require('cors');
const connectDB = require('./config/db');

// ── Step 2: Connect to MongoDB ──
connectDB();

// ── Step 3: Create Express App ──
// express() creates the application object
// All middleware and routes are attached to this 'app'
const app = express();
// app.user=((req,res,next)=>{
//   req.user={
//   _id:"123",
//   role:"admin"
// };
// next();
// });

// ── Step 4: Global Middleware ──

// cors() → allows your React frontend (on port 3000) to call this backend (on port 5000)
// Without this, the browser BLOCKS cross-origin requests (security policy)
app.use(cors({origin:"http://localhost:5173",credentials:true}));

// express.json() → parses incoming request body as JSON
// Without this, req.body will be undefined
// When frontend sends: { "email": "a@b.com", "password": "123" }
// express.json() converts it into a usable JavaScript object
app.use(express.json());

// ── Step 5: Mount Routes ──
// app.use(path, router) means:
// "Any request starting with /api/auth → hand it to authRoutes"
// Example: POST /api/auth/login → goes to authRoutes → login controller

app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/task',     require('./routes/taskRoutes'));
app.use('/api/report',   require('./routes/reportRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));

// ── Step 6: Root Route (just to check server is alive) ──
app.get('/', (req, res) => {
  res.json({ message: '✅ Task Management API is running' });
});

// ── Step 7: 404 Handler — for unknown routes ──
// If no route matched above, this runs
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ── Step 8: Global Error Handler ──
// If any controller throws an error that wasn't caught, it comes here
// next(error) in any controller would trigger this
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

// ── Step 9: Start Listening ──
// process.env.PORT → from .env file (5000)
// If .env not set, fallback to 5000
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

console.log("ROOt ROUTE ACTIVE");
