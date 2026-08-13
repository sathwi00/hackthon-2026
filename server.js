// ==========================================================================
// SERVER.JS — Main Express Application Entry Point
// Digital Notice Board Backend API
// ==========================================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Initialize database on startup
require('./database');

// Import routes
const noticesRouter = require('./routes/notices');
const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// ==========================================================================
// MIDDLEWARE
// ==========================================================================

// Allow requests from the frontend (index.html opened in browser)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'x-admin-passkey']
}));

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files (index.html, styles.css, app.js) from parent folder
app.use(express.static(path.join(__dirname, '..')));

// ==========================================================================
// ROUTES
// ==========================================================================

app.use('/api/notices', noticesRouter);
app.use('/api/auth', authRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Digital Notice Board API is running!',
    timestamp: new Date().toISOString()
  });
});

// Catch-all — serve index.html for any unknown route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ==========================================================================
// START SERVER
// ==========================================================================

app.listen(PORT, () => {
  console.log('');
  console.log('==============================================');
  console.log('  Digital Notice Board — Backend Server');
  console.log('==============================================');
  console.log(`  Server running at: http://localhost:${PORT}`);
  console.log(`  API Base URL:       http://localhost:${PORT}/api`);
  console.log(`  Health Check:       http://localhost:${PORT}/api/health`);
  console.log('==============================================');
  console.log('');
});
