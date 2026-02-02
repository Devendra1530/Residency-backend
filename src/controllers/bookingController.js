// controllers/bookingController.js
const Booking = require('../models/booking');
const Room = require('../models/room');

// GET /api/bookings
async function listBookings(req, res) {
  try {
    const bookings = await Booking.find()
      .populate('roomId', 'roomName code roomType price')
      .sort({ checkInDate: -1 })
      .lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
}

// GET /api/bookings/:id
async function getBooking(req, res) {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('roomId', 'roomName code roomType price');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching booking', error: error.message });
  }
}

// GET /api/bookings/room/:roomId
async function getBookingsByRoom(req, res) {
  try {
    const bookings = await Booking.find({ roomId: req.params.roomId })
      .populate('roomId')
      .sort({ checkInDate: 1 })
      .lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching room bookings', error: error.message });
  }
}

// POST /api/bookings
async function createBooking(req, res) {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkInDate, checkOutDate, specialRequests, paymentMethod } = req.body;

    // Validation
    if (!roomId || !guestName || !guestEmail || !guestPhone || !checkInDate || !checkOutDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkOut <= checkIn) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    // Check if room exists
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // Check for booking conflicts
    const conflicts = await Booking.findOne({
      roomId,
      status: { $ne: 'cancelled' },
      $or: [
        {
          checkInDate: { $lt: checkOut },
          checkOutDate: { $gt: checkIn }
        }
      ]
    });

    if (conflicts) {
      return res.status(409).json({ message: 'Room is already booked for the selected dates' });
    }

    // Calculate number of nights and total price
    const numberOfNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = numberOfNights * room.price;

    const booking = new Booking({
      roomId,
      guestName,
      guestEmail,
      guestPhone,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfNights,
      totalPrice,
      specialRequests,
      paymentMethod
    });

    await booking.save();
    const populated = await booking.populate('roomId', 'roomName code roomType price');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking', error: error.message });
  }
}

// PUT /api/bookings/:id
async function updateBooking(req, res) {
  try {
    const { status, paymentStatus, specialRequests } = req.body;
    
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;
    if (specialRequests !== undefined) booking.specialRequests = specialRequests;

    await booking.save();
    const updated = await booking.populate('roomId', 'roomName code roomType price');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking', error: error.message });
  }
}

// DELETE /api/bookings/:id
async function deleteBooking(req, res) {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting booking', error: error.message });
  }
}

// GET /api/bookings/guest/:email
async function getBookingsByGuest(req, res) {
  try {
    const bookings = await Booking.find({ guestEmail: req.params.email })
      .populate('roomId', 'roomName code roomType price')
      .sort({ checkInDate: -1 })
      .lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching guest bookings', error: error.message });
  }
}

module.exports = {
  listBookings,
  getBooking,
  getBookingsByRoom,
  createBooking,
  updateBooking,
  deleteBooking,
  getBookingsByGuest
};
