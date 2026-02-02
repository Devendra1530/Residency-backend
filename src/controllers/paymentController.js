// controllers/paymentController.js
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/payment');
const Booking = require('../models/booking');

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * Create a Razorpay order for a booking
 * POST /api/payments/create-order
 */
async function createOrder(req, res) {
  try {
    const { bookingId, amount, email, phone } = req.body;

    // Validation
    if (!bookingId || !amount || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: bookingId, amount, email, phone'
      });
    }

    // Verify booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking already has a paid payment
    if (booking.paymentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Booking already paid'
      });
    }

    // Razorpay expects amount in paise (smallest currency unit)
    const razorpayAmount = Math.round(amount * 100);

    // Create Razorpay order
    const options = {
      amount: razorpayAmount,
      currency: 'INR',
      receipt: `booking-${bookingId}-${Date.now()}`,
      payment_capture: 1, // Auto capture payment
      notes: {
        bookingId: bookingId.toString(),
        guestName: booking.guestName,
        guestEmail: booking.guestEmail
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Save payment record with pending status
    const payment = new Payment({
      bookingId,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      status: 'pending',
      email,
      phone,
      notes: razorpayOrder.notes
    });

    await payment.save();

    // Update booking with payment info
    booking.razorpayOrderId = razorpayOrder.id;
    booking.paymentId = payment._id;
    await booking.save();

    // Return order details to frontend
    res.status(201).json({
      success: true,
      order: {
        id: razorpayOrder.id,
        amount: razorpayAmount,
        currency: razorpayOrder.currency,
        receipt: razorpayOrder.receipt,
        key_id: process.env.RAZORPAY_KEY_ID,
        email,
        phone,
        bookingId
      }
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating payment order',
      error: error.message
    });
  }
}

/**
 * Verify Razorpay payment signature
 * POST /api/payments/verify
 */
async function verifyPayment(req, res) {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId } = req.body;

    // Validation
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required verification fields'
      });
    }

    // Verify signature
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed - Invalid signature'
      });
    }

    // Find payment record
    const payment = await Payment.findOne({ razorpayOrderId });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }

    // Update payment record
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = 'completed';
    payment.paidAt = new Date();
    await payment.save();

    // Update booking status
    const booking = await Booking.findById(bookingId);
    if (booking) {
      booking.paymentStatus = 'completed';
      booking.paymentId = payment._id;
      booking.status = 'confirmed';
      await booking.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      payment: {
        id: payment._id,
        status: payment.status,
        amount: payment.amount,
        razorpayPaymentId: payment.razorpayPaymentId,
        paidAt: payment.paidAt
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message
    });
  }
}

/**
 * Handle failed payment
 * POST /api/payments/failed
 */
async function handleFailedPayment(req, res) {
  try {
    const { razorpayOrderId, reason, bookingId } = req.body;

    if (!razorpayOrderId || !bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Update payment record
    const payment = await Payment.findOne({ razorpayOrderId });
    if (payment) {
      payment.status = 'failed';
      payment.failureReason = reason || 'Payment cancelled by user';
      await payment.save();
    }

    // Update booking
    const booking = await Booking.findById(bookingId);
    if (booking) {
      booking.paymentStatus = 'failed';
      await booking.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment failure recorded'
    });
  } catch (error) {
    console.error('Failed payment handler error:', error);
    res.status(500).json({
      success: false,
      message: 'Error handling payment failure',
      error: error.message
    });
  }
}

/**
 * Get payment details by booking ID
 * GET /api/payments/booking/:bookingId
 */
async function getPaymentByBooking(req, res) {
  try {
    const { bookingId } = req.params;

    const payment = await Payment.findOne({ bookingId })
      .populate('bookingId', 'guestName guestEmail totalPrice status');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.json({
      success: true,
      payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment',
      error: error.message
    });
  }
}

/**
 * Get all payments (Admin)
 * GET /api/payments/admin/all
 */
async function getAllPayments(req, res) {
  try {
    const { status, startDate, endDate, limit = 50, skip = 0 } = req.query;

    let filter = {};

    if (status) {
      filter.status = status;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    const payments = await Payment.find(filter)
      .populate('bookingId', 'guestName guestEmail guestPhone totalPrice status checkInDate checkOutDate')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await Payment.countDocuments(filter);

    res.json({
      success: true,
      data: payments,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payments',
      error: error.message
    });
  }
}

/**
 * Get payment statistics (Admin)
 * GET /api/payments/admin/stats
 */
async function getPaymentStats(req, res) {
  try {
    const { startDate, endDate } = req.query;

    let matchStage = {};
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) {
        matchStage.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        matchStage.createdAt.$lte = new Date(endDate);
      }
    }

    const stats = await Payment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const overallStats = await Payment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalPayments: { $sum: 1 },
          totalRevenue: { $sum: '$amount' },
          totalRefunded: {
            $sum: {
              $cond: [{ $eq: ['$status', 'refunded'] }, '$refundAmount', 0]
            }
          },
          completedPayments: {
            $sum: {
              $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
            }
          },
          failedPayments: {
            $sum: {
              $cond: [{ $eq: ['$status', 'failed'] }, 1, 0]
            }
          },
          pendingPayments: {
            $sum: {
              $cond: [{ $eq: ['$status', 'pending'] }, 1, 0]
            }
          }
        }
      }
    ]);

    res.json({
      success: true,
      stats,
      overall: overallStats[0] || {
        totalPayments: 0,
        totalRevenue: 0,
        completedPayments: 0,
        failedPayments: 0,
        pendingPayments: 0,
        totalRefunded: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment statistics',
      error: error.message
    });
  }
}

/**
 * Process refund
 * POST /api/payments/:paymentId/refund
 */
async function processRefund(req, res) {
  try {
    const { paymentId } = req.params;
    const { reason, amount } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Only completed payments can be refunded'
      });
    }

    if (!payment.razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID not available for refund'
      });
    }

    try {
      // Request refund from Razorpay
      const refundAmount = amount ? Math.round(amount * 100) : Math.round(payment.amount * 100);

      const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
        amount: refundAmount,
        notes: {
          reason: reason || 'Refund requested'
        }
      });

      // Update payment record
      payment.refundId = refund.id;
      payment.refundAmount = refund.amount / 100;
      payment.refundReason = reason || 'Refund requested';
      payment.refundedAt = new Date();

      if (refund.amount === Math.round(payment.amount * 100)) {
        payment.status = 'refunded';
        payment.refundStatus = 'full_refund';
      } else {
        payment.refundStatus = 'partial_refund';
      }

      await payment.save();

      // Update booking if fully refunded
      if (payment.status === 'refunded') {
        const booking = await Booking.findById(payment.bookingId);
        if (booking) {
          booking.status = 'cancelled';
          booking.paymentStatus = 'failed';
          await booking.save();
        }
      }

      res.json({
        success: true,
        message: 'Refund processed successfully',
        refund: {
          id: refund.id,
          amount: refund.amount / 100,
          status: refund.status
        }
      });
    } catch (razorpayError) {
      res.status(400).json({
        success: false,
        message: 'Razorpay refund failed',
        error: razorpayError.message
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error processing refund',
      error: error.message
    });
  }
}

/**
 * Get payment history for admin dashboard
 * GET /api/payments/admin/dashboard
 */
async function getPaymentDashboard(req, res) {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get daily revenue
    const dailyRevenue = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          paidAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$paidAt' }
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get payment methods distribution
    const paymentMethods = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          paidAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$method',
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get recent transactions
    const recentTransactions = await Payment.find({
      status: 'completed',
      paidAt: { $gte: startDate }
    })
      .populate('bookingId', 'guestName guestEmail totalPrice')
      .sort({ paidAt: -1 })
      .limit(10)
      .lean();

    res.json({
      success: true,
      dashboard: {
        dailyRevenue,
        paymentMethods,
        recentTransactions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  handleFailedPayment,
  getPaymentByBooking,
  getAllPayments,
  getPaymentStats,
  processRefund,
  getPaymentDashboard
};
