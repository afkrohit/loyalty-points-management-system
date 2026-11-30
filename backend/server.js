// ============================================================
// server.js - Main entry point for the Express application
// Loyalty Points Management System
// ============================================================

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

// Import route files
const customerRoutes   = require('./routes/customers');
const purchaseRoutes   = require('./routes/purchases');
const rewardRoutes     = require('./routes/rewards');
const redemptionRoutes = require('./routes/redemptions');
const pointsRoutes     = require('./routes/points');
const dashboardRoutes  = require('./routes/dashboard');
const errorHandler     = require('./middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());                           // Allow frontend requests
app.use(express.json());                   // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));

// Serve the frontend folder as static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── API Routes ────────────────────────────────────────────────
app.use('/api/dashboard',   dashboardRoutes);
app.use('/api/customers',   customerRoutes);
app.use('/api/purchases',   purchaseRoutes);
app.use('/api/rewards',     rewardRoutes);
app.use('/api/redemptions', redemptionRoutes);
app.use('/api/points',      pointsRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Loyalty Points API is running', timestamp: new Date() });
});

// ── Global error handler ──────────────────────────────────────
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅ Loyalty Points Management System`);
  console.log(`   Server running at: http://localhost:${PORT}`);
  console.log(`   API base URL:      http://localhost:${PORT}/api`);
  console.log(`   Environment:       ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
