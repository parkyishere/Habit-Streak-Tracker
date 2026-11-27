const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const colors = require('colors'); // For colored console logs
//const terminalLink = require('terminal-link'); //requiredd for terminal link in console logs //disabled for now due to issues with Windows terminal
require('dotenv').config();

// Initialize DB pool setup
const pool = require('./config/db');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const habitRoutes = require('./routes/habitRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const kpiRoutes = require('./routes/kpiRoutes');
const todoRoutes = require('./routes/todoRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Import Middleware
const cookieParser = require('cookie-parser');
const { createRateLimiter, csrfProtection } = require('./middleware/security');

const app = express();
const server = http.createServer(app);

// Configure CORS for frontend access (runs-on.dev and local dev)
const allowedOrigins = [
  'https://parky.runs-on.dev',
  'http://localhost:3000',
  'http://localhost:5000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5000'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.runs-on.dev')) {
      return callback(null, true);
    }
    return callback(new Error('Blocked by CORS policy'));
  },
  credentials: true
}));

// Initialize Socket.io with credentials and dynamic CORS origin
const io = require('socket.io')(server, {
  cors: {
    origin: true,
    credentials: true,
    methods: ["GET", "POST"]
  }
});

app.set('io', io);

// --- GLOBAL MIDDLEWARE ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Admin Routes (Completely unrestricted - zero rate limiting)
app.use('/api/admin', adminRoutes);

// Security Layer: Rate Limiting & CSRF Protection for standard client endpoints
const apiLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 300 });
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many authentication attempts. Please try again later.'
});

app.use('/api/auth/', authLimiter);
app.use('/api/', apiLimiter);
app.use(csrfProtection(allowedOrigins));

app.use(express.static(path.join(__dirname, 'public')));

// Feature Flags Configuration
const features = require('./config/features');

// --- API ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/kpi-summary', kpiRoutes);
app.use('/api/todos', todoRoutes);

// Feature flags endpoint
app.get('/api/features', (req, res) => {
  res.json({ success: true, features });
});

// Admin console page routes
app.get('/admin/login', (req, res) => {
  res.redirect('/login.html?mode=admin');
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'Habit Tracker Engine active & DB connected' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Root fallback route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.io Connection Event
io.on('connection', (socket) => {
  console.log(`Real-time client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`.blue.bold);
});