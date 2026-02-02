const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    index: true
  },

  // Razorpay Order Details
  razorpayOrderId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  // Payment Details
  razorpayPaymentId: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },

  razorpaySignature: {
    type: String,
    sparse: true
  },

  // Amount Details
  amount: {
    type: Number,
    required: true
  },

  currency: {
    type: String,
    default: 'INR'
  },

  // Payment Status
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending',
    index: true
  },

  // Payment Method
  method: {
    type: String,
    enum: ['credit_card', 'debit_card', 'netbanking', 'wallet', 'upi', 'emi'],
    sparse: true
  },

  // Bank/Card Details
  bankAccount: {
    type: String,
    sparse: true
  },

  cardId: {
    type: String,
    sparse: true
  },

  email: {
    type: String,
    required: true,
    lowercase: true
  },

  phone: {
    type: String,
    required: true
  },

  // Service charges/fees breakdown
  serviceCharge: {
    type: Number,
    default: 0
  },

  taxAmount: {
    type: Number,
    default: 0
  },

  // Error tracking
  failureReason: {
    type: String,
    sparse: true
  },

  // Receipt
  receiptId: {
    type: String,
    sparse: true
  },

  // Refund Details
  refundId: {
    type: String,
    unique: true,
    sparse: true
  },

  refundAmount: {
    type: Number,
    default: 0
  },

  refundReason: {
    type: String,
    sparse: true
  },

  refundStatus: {
    type: String,
    enum: ['no_refund', 'partial_refund', 'full_refund'],
    default: 'no_refund'
  },

  // Additional metadata
  notes: mongoose.Schema.Types.Mixed,
  acquirerData: mongoose.Schema.Types.Mixed,

  // Payment timestamps
  paidAt: Date,
  refundedAt: Date

}, { timestamps: true });

// Indexes for quick lookups
PaymentSchema.index({ bookingId: 1, status: 1 });
PaymentSchema.index({ razorpayOrderId: 1, status: 1 });
PaymentSchema.index({ createdAt: -1 });
PaymentSchema.index({ paidAt: -1 });

module.exports = mongoose.model('Payment', PaymentSchema);
