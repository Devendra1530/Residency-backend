// scripts/seedRooms.js
const mongoose = require("mongoose");
const path = require('path');
const Room = require(path.join(__dirname, '../models/room.js'));
const connectDB = require("../config/db");

const sample = [
    {
        code: "R-001",
        roomName: "BlueStar Room",
        roomType: "Single",
        price: 800,
        status: "Available",
        description: "Cozy single room with city view",
        maxOccupancy: 1,
    },
    {
        code: "R-002",
        roomName: "Sunrise Suite",
        roomType: "Double",
        price: 1500,
        status: "Booked",
        description: "Spacious double room with balcony",
        maxOccupancy: 2,
    },
    {
        code: "R-003",
        roomName: "Emerald",
        roomType: "Single",
        price: 900,
        status: "Available",
        description: "Elegant single room",
        maxOccupancy: 1,
    },
    {
        code: "R-004",
        roomName: "Lakeview",
        roomType: "Suite",
        price: 2200,
        status: "Available",
        description: "Luxury suite with lake view",
        maxOccupancy: 4,
    },
    {
        code: "R-005",
        roomName: "Orchid",
        roomType: "Double",
        price: 1400,
        status: "Booked",
        description: "Comfortable double room",
        maxOccupancy: 2,
    },
    {
        code: "R-006",
        roomName: "Rose",
        roomType: "Single",
        price: 700,
        status: "Available",
        description: "Budget-friendly single room",
        maxOccupancy: 1,
    },
    {
        code: "R-007",
        roomName: "Jasmine",
        roomType: "Single",
        price: 750,
        status: "Booked",
        description: "Charming single room",
        maxOccupancy: 1,
    },
    {
        code: "R-008",
        roomName: "Maple",
        roomType: "Double",
        price: 1200,
        status: "Available",
        description: "Modern double room",
        maxOccupancy: 2,
    },
    {
        code: "R-009",
        roomName: "Sapphire",
        roomType: "Suite",
        price: 2400,
        status: "Available",
        description: "Premium suite with amenities",
        maxOccupancy: 4,
    },
    {
        code: "R-010",
        roomName: "Topaz",
        roomType: "Single",
        price: 780,
        status: "Available",
        description: "Comfortable single room",
        maxOccupancy: 1,
    },
    {
        code: "R-011",
        roomName: "Cedar",
        roomType: "Double",
        price: 1100,
        status: "Available",
        description: "Spacious double room",
        maxOccupancy: 2,
    },
    {
        code: "R-012",
        roomName: "Olive",
        roomType: "Single",
        price: 820,
        status: "Available",
        description: "Cozy single room",
        maxOccupancy: 1,
    },
    {
        code: "R-013",
        roomName: "Pearl",
        roomType: "Suite",
        price: 2100,
        status: "Booked",
        description: "Elegant suite",
        maxOccupancy: 4,
    },
    {
        code: "R-014",
        roomName: "Cobalt",
        roomType: "Double",
        price: 1300,
        status: "Available",
        description: "Contemporary double room",
        maxOccupancy: 2,
    },
    {
        code: "R-015",
        roomName: "Sunset",
        roomType: "Single",
        price: 760,
        status: "Available",
        description: "Pleasant single room",
        maxOccupancy: 1,
    },
];
function generateCode(index) {
  // Create a stable short code per index (ensures uniqueness within this seed)
  return `R-${String(index + 1).padStart(3, '0')}`;
}


async function run() {
    await connectDB(
        process.env.MONGO_URI || "mongodb://localhost:27017/residency"
    );
    await Room.deleteMany({}); // WARNING: clears existing rooms
    // Ensure each item has a code (and avoid duplicates in this run)
  const prepared = sample.map((r, idx) => {
    return {
      code: r.code || generateCode(idx),
      ...r
    };
  });
    await Room.insertMany(prepared, { ordered: true });
  console.log('Seeded rooms:', prepared.length);
      await mongoose.disconnect();
      process.exit(0);
}

run().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
