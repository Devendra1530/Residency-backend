const mongoose = require('mongoose');

const ServiceAssignmentSchema = new mongoose.Schema({
  assignmentId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
    index: true
  },
  serviceName: {
    type: String
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    index: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  assignedDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Cancelled'],
    default: 'Pending',
    index: true
  },
  notes: {
    type: String
  }
}, { timestamps: true });

// Indexes for efficient querying
ServiceAssignmentSchema.index({ serviceId: 1, bookingId: 1 });
ServiceAssignmentSchema.index({ bookingId: 1, status: 1 });
ServiceAssignmentSchema.index({ assignedDate: -1 });

module.exports = mongoose.model('ServiceAssignment', ServiceAssignmentSchema);
