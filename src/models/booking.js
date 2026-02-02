const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
    index: true
  },

  guestName: { type: String, required: true },
  guestEmail: { type: String, required: true, lowercase: true },
  guestPhone: { type: String, required: true },

  checkInDate: { type: Date, required: true, index: true },
  checkOutDate: { type: Date, required: true, index: true },

  numberOfNights: { type: Number, required: true },
  totalPrice: { type: Number, required: true },

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
    default: 'pending',
    index: true
  },

  specialRequests: { type: String },

  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'bank_transfer', 'cash']
  },

  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },

  // Reference to Payment document
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    sparse: true
  },

  // Razorpay Order ID for quick reference
  razorpayOrderId: {
    type: String,
    sparse: true,
    index: true
  },

  meta: mongoose.Schema.Types.Mixed
}, { timestamps: true });

// Indexes
BookingSchema.index({ roomId: 1, checkInDate: 1, checkOutDate: 1 });
BookingSchema.index({ guestEmail: 1 });

module.exports = mongoose.model('Booking', BookingSchema);
