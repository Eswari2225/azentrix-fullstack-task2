/**
 * db.js - Middleware to short-circuit requests when MongoDB is not connected.
 * This prevents requests from hanging while mongoose buffers operations.
 */
const mongoose = require('mongoose')
console.log('MONGO_URI:', process.env.MONGO_URI);
const checkDbConnected = (req, res, next) => {
  // readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Service Unavailable: database not connected' })
  }
  return next()
}

module.exports = checkDbConnected
