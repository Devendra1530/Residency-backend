// src/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB(process.env.MONGO_URI);

// Swagger documentation
const swaggerDocs = require('./config/swagger');

// Routes
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const serviceAssignmentRoutes = require('./routes/serviceAssignmentRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

// Test route
app.get('/', (req, res) => {
  res.send("Residency Backend API is working");
});

// Register API routes
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/service-assignments', serviceAssignmentRoutes);
app.use('/api/payments', paymentRoutes);

// Setup Swagger documentation
swaggerDocs(app);

// Listen on port
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


