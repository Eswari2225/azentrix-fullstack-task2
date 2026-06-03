const mongoose = require('mongoose');

const connectDB = async () => {
  // bufferCommands=true means Mongoose queues operations until the DB is connected
  // This prevents "Cannot perform operations on a disconnected connection" errors
  mongoose.set('bufferCommands', true);

  if (!process.env.MONGO_URI) {
    console.warn('⚠️  MONGO_URI not set — skipping MongoDB connection (development fallback).');
    return false;
  }

  const maxAttempts = parseInt(process.env.MONGO_RETRY_ATTEMPTS, 10) || 3;
  const baseDelayMs = 1000;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
      });

      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return true;
    } catch (error) {
      console.error(
        `❌ MongoDB Connection Error (attempt ${attempt}/${maxAttempts}): ${error.message}`
      );

      if (attempt < maxAttempts) {
        const delayMs = baseDelayMs * Math.pow(2, attempt - 1);
        console.log(`↻ Retrying MongoDB connection in ${delayMs}ms...`);

        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }

      console.error(
        'Continuing without DB connection. Some features will be unavailable until the DB is reachable.'
      );

      return false;
    }
  }
};

module.exports = connectDB;