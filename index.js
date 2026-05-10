const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { connectDB, getDatabaseState } = require('./config/database');
const { countActiveUsers } = require('./repositories/userRepository');
const { countMembershipPurchases } = require('./repositories/membershipRepository');

const app = express();
const PORT = process.env.PORT || 8000;
const clientIndexPath = path.join(__dirname, '..', 'index.html');

app.disable('x-powered-by');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/api/health', async (req, res) => {
  try {
    const [activeUsers, membershipsSold] = await Promise.all([
      countActiveUsers(),
      countMembershipPurchases()
    ]);

    res.json({
      status: 'ok',
      app: 'GreenVista',
      database: getDatabaseState(),
      stats: {
        activeUsers,
        membershipsSold
      },
      serverTime: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      error: 'Unable to load system status'
    });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/memberships', require('./routes/memberships'));

app.get(['/', '/index.html'], (req, res) => {
  res.sendFile(clientIndexPath);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Route not found' });
  }

  return res.sendFile(clientIndexPath);
});

// Start server
const startServer = async (port = PORT) => {
  await connectDB();

  return app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Server failed to start:', error.message);
    process.exit(1);
  });
}

module.exports = {
  app,
  startServer
};
