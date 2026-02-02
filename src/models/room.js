// models/Room.js
const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  // unique identifier (MongoDB provides _id automatically)
  code: { type: String, required: true, unique: true, index: true },
  // human-friendly room name (roomName in Angular)
  roomName: { type: String, required: true, index: true },
  // type: Single / Double / Suite
  roomType: { type: String, enum: ['Single', 'Double', 'Suite'], required: true, index: true },
  // price per night / unit
  price: { type: Number, required: true },
  // status: Available | Booked | Under Maintenance
  status: { type: String, enum: ['Available', 'Booked', 'Under Maintenance'], default: 'Available', index: true },
  // optional text
  description: { type: String },
  // array of facility names
  facilities: { type: [String], default: [] },
  // maximum occupancy
  maxOccupancy: { type: Number, default: 1 },
  // optional image URL
  imageUrl: { type: String },
  // flexible metadata
  meta: mongoose.Schema.Types.Mixed
}, { timestamps: true });

// helpful index to speed up common queries (already partly present)
RoomSchema.index({ roomType: 1, status: 1 });

module.exports = mongoose.model('Room', RoomSchema);
