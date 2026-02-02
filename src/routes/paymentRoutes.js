// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

/**
 * @swagger
 * tags:
 *   - name: Payments
 *     description: Payment processing and verification
 */

/**
 * @swagger
 * /api/payments/create-order:
 *   post:
 *     summary: Create a Razorpay order for booking payment
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookingId
 *               - amount
 *               - email
 *               - phone
 *             properties:
 *               bookingId:
 *                 type: string
 *                 example: "65f7c8d3e1f4a5c2b3d4e5f6"
 *               amount:
 *                 type: number
 *                 example: 5000
 *               email:
 *                 type: string
 *                 example: "guest@example.com"
 *               phone:
 *                 type: string
 *                 example: "9876543210"
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 order:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     amount:
 *                       type: number
 *                     currency:
 *                       type: string
 *                     key_id:
 *                       type: string
 *       400:
 *         description: Missing required fields
 *       404:
 *         description: Booking not found
 */
router.post('/create-order', paymentController.createOrder);

/**
 * @swagger
 * /api/payments/verify:
 *   post:
 *     summary: Verify Razorpay payment signature
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpayOrderId
 *               - razorpayPaymentId
 *               - razorpaySignature
 *               - bookingId
 *             properties:
 *               razorpayOrderId:
 *                 type: string
 *               razorpayPaymentId:
 *                 type: string
 *               razorpaySignature:
 *                 type: string
 *               bookingId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 payment:
 *                   type: object
 *       400:
 *         description: Invalid signature or missing fields
 */
router.post('/verify', paymentController.verifyPayment);

/**
 * @swagger
 * /api/payments/failed:
 *   post:
 *     summary: Record a failed payment attempt
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpayOrderId
 *               - bookingId
 *             properties:
 *               razorpayOrderId:
 *                 type: string
 *               bookingId:
 *                 type: string
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Failure recorded
 */
router.post('/failed', paymentController.handleFailedPayment);

/**
 * @swagger
 * /api/payments/booking/{bookingId}:
 *   get:
 *     summary: Get payment details by booking ID
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment details found
 *       404:
 *         description: Payment not found
 */
router.get('/booking/:bookingId', paymentController.getPaymentByBooking);

/**
 * @swagger
 * /api/payments/{paymentId}/refund:
 *   post:
 *     summary: Process a refund for a completed payment
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: paymentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 description: Refund amount (if partial refund)
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Refund processed successfully
 *       400:
 *         description: Invalid payment or refund request
 *       404:
 *         description: Payment not found
 */
router.post('/:paymentId/refund', paymentController.processRefund);

// Admin routes
/**
 * @swagger
 * /api/payments/admin/all:
 *   get:
 *     summary: Get all payments (Admin) with filters
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, completed, failed, refunded]
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 50
 *       - in: query
 *         name: skip
 *         schema:
 *           type: number
 *           default: 0
 *     responses:
 *       200:
 *         description: List of all payments with pagination
 */
router.get('/admin/all', paymentController.getAllPayments);

/**
 * @swagger
 * /api/payments/admin/stats:
 *   get:
 *     summary: Get payment statistics (Admin)
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Payment statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 stats:
 *                   type: array
 *                 overall:
 *                   type: object
 */
router.get('/admin/stats', paymentController.getPaymentStats);

/**
 * @swagger
 * /api/payments/admin/dashboard:
 *   get:
 *     summary: Get payment dashboard data (Admin)
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: number
 *           default: 30
 *           description: Number of days to include in dashboard
 *     responses:
 *       200:
 *         description: Dashboard data with daily revenue, payment methods, and recent transactions
 */
router.get('/admin/dashboard', paymentController.getPaymentDashboard);

module.exports = router;
