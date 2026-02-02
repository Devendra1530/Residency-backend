// controllers/serviceAssignmentController.js
const ServiceAssignment = require('../models/serviceAssignment');
const Service = require('../models/service');
const Booking = require('../models/booking');

// GET /api/service-assignments - Get all assignments
async function listAssignments(req, res) {
  try {
    const { bookingId, serviceId, status } = req.query;
    let filter = {};

    if (bookingId) filter.bookingId = bookingId;
    if (serviceId) filter.serviceId = serviceId;
    if (status) filter.status = status;

    const assignments = await ServiceAssignment.find(filter)
      .populate('serviceId', 'name price category')
      .populate('bookingId', 'guestName guestEmail checkInDate checkOutDate')
      .sort({ assignedDate: -1 })
      .lean();

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
}

// GET /api/service-assignments/:id - Get assignment by ID
async function getAssignment(req, res) {
  try {
    const assignment = await ServiceAssignment.findById(req.params.id)
      .populate('serviceId', 'name price category')
      .populate('bookingId', 'guestName guestEmail checkInDate checkOutDate');
    
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignment', error: error.message });
  }
}

// POST /api/service-assignments - Create new assignment
async function createAssignment(req, res) {
  try {
    const { serviceId, bookingId, quantity, notes } = req.body;

    // Validation
    if (!serviceId || !bookingId || quantity === undefined) {
      return res.status(400).json({ message: 'Missing required fields: serviceId, bookingId, quantity' });
    }

    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    // Check if service exists
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    // Check if booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Generate unique assignmentId
    const assignmentId = `ASN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Calculate total price
    const totalPrice = quantity * service.price;

    const assignment = new ServiceAssignment({
      assignmentId,
      serviceId,
      serviceName: service.name,
      bookingId,
      quantity,
      totalPrice,
      assignedDate: new Date(),
      status: 'Pending',
      notes
    });

    await assignment.save();
    const populated = await assignment.populate('serviceId', 'name price category');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating assignment', error: error.message });
  }
}

// PUT /api/service-assignments/:id - Update assignment
async function updateAssignment(req, res) {
  try {
    const { quantity, status, notes } = req.body;
    
    const assignment = await ServiceAssignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    if (quantity !== undefined) {
      if (quantity < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });
      assignment.quantity = quantity;
      
      // Recalculate total price
      const service = await Service.findById(assignment.serviceId);
      assignment.totalPrice = quantity * service.price;
    }

    if (status !== undefined) assignment.status = status;
    if (notes !== undefined) assignment.notes = notes;

    await assignment.save();
    const updated = await assignment.populate('serviceId', 'name price category');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating assignment', error: error.message });
  }
}

// DELETE /api/service-assignments/:id - Delete assignment
async function deleteAssignment(req, res) {
  try {
    const assignment = await ServiceAssignment.findByIdAndDelete(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json({ success: true, message: 'Assignment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting assignment', error: error.message });
  }
}

// GET /api/service-assignments/booking/:bookingId - Get assignments by booking
async function getAssignmentsByBooking(req, res) {
  try {
    const assignments = await ServiceAssignment.find({ bookingId: req.params.bookingId })
      .populate('serviceId', 'name price category')
      .sort({ assignedDate: -1 })
      .lean();
    
    if (assignments.length === 0) {
      return res.status(404).json({ message: 'No service assignments found for this booking' });
    }
    
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
}

module.exports = {
  listAssignments,
  getAssignment,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentsByBooking
};
