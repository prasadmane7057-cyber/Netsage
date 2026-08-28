const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Core Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    project: 'NetSage AI',
    description: 'Applied AI + Network Troubleshooting Assistant with Human-in-the-Loop Review',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    mode: process.env.NODE_ENV || 'development',
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/cases', require('./routes/caseRoutes'));
app.use('/api/diagnostics', require('./routes/diagRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/exports', require('./routes/exportRoutes'));

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
let server;

if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, async () => {
    console.log(`=======================================================`);
    console.log(`🚀 NetSage AI Backend Server running on port ${PORT}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
    console.log(`=======================================================`);

    // Auto-seed initial demo accounts and cases
    try {
      const seedService = require('./services/seedService');
      await seedService.seedInitialData();
    } catch (err) {
      console.warn('[Seed Service] Note:', err.message);
    }
  });
}

module.exports = { app, server };