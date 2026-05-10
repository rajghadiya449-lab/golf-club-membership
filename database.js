const mongoose = require('mongoose');

const databaseState = {
  connected: false,
  mode: 'file',
  error: null
};

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp';

  if (mongoose.connection.readyState === 1) {
    databaseState.connected = true;
    databaseState.mode = 'mongo';
    databaseState.error = null;
    return true;
  }

  try {
    console.log('Connecting to MongoDB...');
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000
    });

    databaseState.connected = true;
    databaseState.mode = 'mongo';
    databaseState.error = null;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    databaseState.connected = false;
    databaseState.mode = 'file';
    databaseState.error = error.message;
    console.warn(`MongoDB unavailable. Falling back to local file storage. (${error.message})`);
    return false;
  }
};

const isDatabaseConnected = () => (
  databaseState.connected && mongoose.connection.readyState === 1
);

const getDatabaseState = () => ({
  connected: isDatabaseConnected(),
  mode: isDatabaseConnected() ? 'mongo' : databaseState.mode,
  error: isDatabaseConnected() ? null : databaseState.error
});

module.exports = {
  connectDB,
  getDatabaseState,
  isDatabaseConnected
};
