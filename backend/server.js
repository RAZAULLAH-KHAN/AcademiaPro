const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const User = require('./models/User');
const seedData = require('./utils/seeder');

// Load environment variables
dotenv.config();

const app = express();

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);

// Dev Logging Middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AcademiaPro Enterprise Institute Management API is healthy and operational',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    developer: 'Muhammad Raza Ullah Khan',
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/enrollments', require('./routes/enrollmentRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// 404 Route Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Check if database is empty and auto-seed if needed
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Server] No existing users found. Auto-seeding initial demo data...');
      await seedData();
    }

    const server = app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(` AcademiaPro Enterprise API Server Running          `);
      console.log(` Port:    http://localhost:${PORT}                   `);
      console.log(` Health:  http://localhost:${PORT}/api/health        `);
      console.log(` Mode:    ${process.env.NODE_ENV || 'development'}  `);
      console.log(`====================================================`);
    });

    return server;
  } catch (error) {
    console.error('[Server] Failed to initialize server:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
