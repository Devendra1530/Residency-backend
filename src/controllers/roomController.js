// controllers/roomController.js
const Room = require('../models/room');

// GET /api/rooms
async function listRooms(req, res) {
  const rooms = await Room.find().sort({ roomName: 1 }).lean();
  res.json(rooms);
}

// GET /api/rooms/available
async function listAvailableRooms(req, res) {
  const rooms = await Room.find({ status: 'Available' }).sort({ price: 1 }).lean();
  res.json(rooms);
}

// GET /api/rooms/type/:type
async function listRoomsByType(req, res) {
  const type = req.params.type;
  if (!['Single','Double','Suite'].includes(type)) return res.status(400).json({ message: 'Invalid type' });
  const rooms = await Room.find({ roomType: type }).lean();
  res.json(rooms);
}

// GET /api/rooms/:id
async function getRoom(req, res) {
  const room = await Room.findById(req.params.id).lean();
  if (!room) return res.status(404).json({ message: 'Room not found' });
  res.json(room);
}

// POST /api/rooms
async function createRoom(req, res) {
  // validate minimal fields on server too
  const { roomName, roomType, price, description, facilities, maxOccupancy, imageUrl, code } = req.body;
  if (!roomName || !roomType || !price) return res.status(400).json({ message: 'Missing required fields' });

  // use provided code or generate one
  const roomCode = code || `R-${Date.now().toString().slice(-6)}`;
  const existing = await Room.findOne({ code: roomCode });
  if (existing) return res.status(409).json({ message: 'Room code already exists' });

  const room = await Room.create({
    code: roomCode,
    roomName, roomType, price, description, facilities, maxOccupancy, imageUrl, status: 'Available'
  });
  res.status(201).json(room);
}

// PUT /api/rooms/:id
async function updateRoom(req, res) {
  const updates = req.body;
  const room = await Room.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).lean();
  if (!room) return res.status(404).json({ message: 'Room not found' });
  res.json(room);
}

// DELETE /api/rooms/:id
async function deleteRoom(req, res) {
  const room = await Room.findByIdAndDelete(req.params.id).lean();
  if (!room) return res.status(404).json({ message: 'Room not found' });
  res.json({ success: true });
}

module.exports = {
  listRooms, listAvailableRooms, listRoomsByType, getRoom, createRoom, updateRoom, deleteRoom
};
