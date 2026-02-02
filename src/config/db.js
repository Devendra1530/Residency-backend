// src/config/db.js
const mongoose = require('mongoose');

async function connectDB(uri) {
  try {
    // Mongoose 6+ uses sensible defaults — don't pass deprecated options
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("MongoDB connection error:", err.message || err);
    process.exit(1);
  }
}

module.exports = connectDB;
