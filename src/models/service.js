const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  serviceId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    enum: ['Housekeeping', 'Food & Beverage', 'Laundry', 'Transport', 'Other'],
    default: 'Other',
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, { timestamps: true });

// Index for efficient querying
ServiceSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Service', ServiceSchema);
