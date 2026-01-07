// Load environment variables from .env file (must be on the first line!)
require('dotenv').config();

// Import libraries
const express = require('express');  // Framework for creating the server
const cors = require('cors');        // Allows requests from frontend
const prisma = require('./config/database');  // Database connection
const authRoutes = require('./routes/authRoutes');

// Create Express application
const app = express();

// Port on which the server will run (from .env or default 3000)
const PORT = process.env.PORT || 3000;
const authenticate = require('./middleware/authMiddleware');
const notesRoutes = require('./routes/notesRoutes');
// ===== MIDDLEWARE =====
// Middleware = functions that run BEFORE processing the request

// Allow requests from other domains (frontend will be on a different address)
app.use(cors());

// Enable the server to parse JSON data in requests
app.use(express.json());
app.use('/uploads', express.static('uploads'));
// Routes
app.use('/auth', authRoutes);
app.use('/notes', notesRoutes);

// ===== ROUTES (ENDPOINTS) =====

// GET /health - Check if server is running
app.get('/health', async (req, res) => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    
    res.status(200).json({
      status: 'ok',
      message: 'Server is running!',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server is running but database connection failed',
      database: 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
});

// GET / - Root endpoint (for testing)
app.get('/', (req, res) => {
  res.json({
    app: 'SpeakNotes API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health - Server health check'
    }
  });
});


// GET /me - Get current user (protected route)
app.get('/me', authenticate, async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name
    }
  });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log('=================================');
  console.log(`Server running at: http://localhost:${PORT}`);
  console.log(`Health check:     http://localhost:${PORT}/health`);
  console.log('=================================');
});