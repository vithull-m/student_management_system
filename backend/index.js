const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const dns = require('node:dns');

// Load environment variables and set DNS servers before requiring/calling DB setup
dotenv.config();
dns.setServers(['1.1.1.1', '8.8.8.8']);

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const { ensureBootstrapAdmin } = require('./controllers/authController');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const ALLOWED_ORIGINS = FRONTEND_ORIGIN.split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Trust Render / Netlify reverse proxy headers (X-Forwarded-Proto, X-Forwarded-For)
app.set('trust proxy', 1);

// Middleware to allow configured frontend origins with credentials and parse JSON/cookies
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (ALLOWED_ORIGINS.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(['/api/auth', '/api/students'], (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// Basic health check routes (direct and via /api proxy)
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Student Management System API is running' });
});
app.get('/api/health', (req, res) => {
  res.status(200).json({
    message: 'Student Management System API is running',
    databaseConnected: mongoose.connection.readyState === 1,
  });
});

// Check database connection before handling student API requests
app.use('/api/auth', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'Database is not connected. Please set a valid MONGO_URI in backend/.env',
    });
  }
  next();
});
app.use('/api/students', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'Database is not connected. Please set a valid MONGO_URI in backend/.env',
    });
  }
  next();
});

app.use('/api/auth', authRoutes);
// Mount student routes
app.use('/api/students', studentRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Basic error handler middleware
app.use((err, req, res, next) => {
  if (err && err.message && err.message.startsWith('CORS policy:')) {
    return res.status(403).json({ message: err.message });
  }
  console.error('Server error:', err.message);
  return res.status(500).json({ message: 'Something went wrong on the server' });
});

// Connect to MongoDB Atlas and start the Express server
async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a random value of at least 32 characters in backend/.env.');
  }

  const isDatabaseConnected = await connectDB();
  if (!isDatabaseConnected) {
    console.error('Server startup aborted: MongoDB connection is required.');
    process.exitCode = 1;
    return;
  }

  await ensureBootstrapAdmin();

  app.listen(PORT, () => {
    console.log('Server is running on http://localhost:' + PORT);
  });
}

startServer().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exitCode = 1;
});