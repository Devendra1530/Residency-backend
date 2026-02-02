// routes/serviceAssignmentRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/serviceAssignmentController');

/**
 * @swagger
 * tags:
 *   - name: Service Assignments
 *     description: Service assignment management
 */

/**
 * @swagger
 * /api/service-assignments:
 *   get:
 *     summary: Get all service assignments
 *     tags: [Service Assignments]
 *     parameters:
 *       - in: query
 *         name: bookingId
 *         schema:
 *           type: string
 *         description: Filter by booking ID
 *       - in: query
 *         name: serviceId
 *         schema:
 *           type: string
 *         description: Filter by service ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, Completed, Cancelled]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: List of all service assignments
 */
router.get('/', controller.listAssignments);

/**
 * @swagger
 * /api/service-assignments:
 *   post:
 *     summary: Create a new service assignment
 *     tags: [Service Assignments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - serviceId
 *               - bookingId
 *               - quantity
 *             properties:
 *               serviceId:
 *                 type: string
 *               bookingId:
 *                 type: string
 *               quantity:
 *                 type: number
 *                 minimum: 1
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Service assignment created successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Service or Booking not found
 */
router.post('/', controller.createAssignment);

/**
 * @swagger
 * /api/service-assignments/{id}:
 *   get:
 *     summary: Get service assignment by ID
 *     tags: [Service Assignments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     responses:
 *       200:
 *         description: Service assignment details
 *       404:
 *         description: Assignment not found
 */
router.get('/:id', controller.getAssignment);

/**
 * @swagger
 * /api/service-assignments/{id}:
 *   put:
 *     summary: Update service assignment
 *     tags: [Service Assignments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity:
 *                 type: number
 *                 minimum: 1
 *               status:
 *                 type: string
 *                 enum: [Pending, Completed, Cancelled]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Assignment updated
 *       404:
 *         description: Assignment not found
 */
router.put('/:id', controller.updateAssignment);

/**
 * @swagger
 * /api/service-assignments/{id}:
 *   delete:
 *     summary: Delete service assignment
 *     tags: [Service Assignments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Assignment deleted successfully
 *       404:
 *         description: Assignment not found
 */
router.delete('/:id', controller.deleteAssignment);

/**
 * @swagger
 * /api/service-assignments/booking/{bookingId}:
 *   get:
 *     summary: Get service assignments by booking
 *     tags: [Service Assignments]
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of assignments for booking
 *       404:
 *         description: No assignments found for this booking
 */
router.get('/booking/:bookingId', controller.getAssignmentsByBooking);

module.exports = router;
