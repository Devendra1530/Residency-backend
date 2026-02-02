// scripts/seedBookings.js
const mongoose = require("mongoose");
const path = require('path');
const Booking = require(path.join(__dirname, '../models/booking.js'));
const Room = require(path.join(__dirname, '../models/room.js'));
const connectDB = require(path.join(__dirname, '../config/db'));

const sampleBookings = [
    {
        guestName: "Devendra Singh",
        guestEmail: "devendra@gmail.com",
        guestPhone: "+91-9876543210",
        checkInDate: new Date("2025-01-10"),
        checkOutDate: new Date("2025-01-12"),
        numberOfNights: 2,
        totalPrice: 1600,
        specialRequests: "Non-smoking room, late checkout please",
        paymentMethod: "credit_card",
        status: "confirmed",
        paymentStatus: "completed"
    },
    {
        guestName: "Priya Sharma",
        guestEmail: "priya.sharma@gmail.com",
        guestPhone: "+91-9123456789",
        checkInDate: new Date("2025-01-15"),
        checkOutDate: new Date("2025-01-18"),
        numberOfNights: 3,
        totalPrice: 3000,
        specialRequests: "Extra pillows and towels",
        paymentMethod: "debit_card",
        status: "confirmed",
        paymentStatus: "completed"
    },
    {
        guestName: "Raj Patel",
        guestEmail: "raj.patel@gmail.com",
        guestPhone: "+91-8765432109",
        checkInDate: new Date("2025-01-20"),
        checkOutDate: new Date("2025-01-22"),
        numberOfNights: 2,
        totalPrice: 2800,
        specialRequests: "High floor preferred",
        paymentMethod: "bank_transfer",
        status: "pending",
        paymentStatus: "pending"
    },
    {
        guestName: "Anita Verma",
        guestEmail: "anita.verma@gmail.com",
        guestPhone: "+91-7654321098",
        checkInDate: new Date("2025-02-01"),
        checkOutDate: new Date("2025-02-05"),
        numberOfNights: 4,
        totalPrice: 3200,
        specialRequests: "Quiet area, baby crib needed",
        paymentMethod: "credit_card",
        status: "confirmed",
        paymentStatus: "completed"
    },
    {
        guestName: "Kumar Gupta",
        guestEmail: "kumar.gupta@gmail.com",
        guestPhone: "+91-6543210987",
        checkInDate: new Date("2025-02-10"),
        checkOutDate: new Date("2025-02-12"),
        numberOfNights: 2,
        totalPrice: 1800,
        specialRequests: "Gym and breakfast included",
        paymentMethod: "credit_card",
        status: "confirmed",
        paymentStatus: "completed"
    }
];

async function seedBookings() {
    try {
        await connectDB(
            process.env.MONGO_URI || "mongodb://localhost:27017/residency"
        );

        // Get all rooms to assign to bookings
        const rooms = await Room.find().limit(5);
        
        if (rooms.length === 0) {
            console.log('No rooms found. Please seed rooms first by running: npm run seed');
            await mongoose.disconnect();
            process.exit(1);
        }

        // Assign roomIds to bookings and save them
        const bookingsToInsert = sampleBookings.map((booking, index) => ({
            ...booking,
            roomId: rooms[index % rooms.length]._id
        }));

        // Clear existing bookings
        await Booking.deleteMany({});

        // Insert new bookings
        const createdBookings = await Booking.insertMany(bookingsToInsert);
        
        console.log(`✅ Successfully seeded ${createdBookings.length} bookings`);
        
        // Display created bookings
        const populatedBookings = await Booking.find()
            .populate('roomId', 'roomName code roomType price');
        
        console.log('\n📋 Seeded Bookings:');
        console.table(populatedBookings.map(b => ({
            bookingId: b._id.toString(),
            guestName: b.guestName,
            guestEmail: b.guestEmail,
            roomName: b.roomId.roomName,
            checkIn: b.checkInDate.toISOString().split('T')[0],
            checkOut: b.checkOutDate.toISOString().split('T')[0],
            status: b.status,
            totalPrice: `$${b.totalPrice}`
        })));

        console.log('\n🔑 Use these Booking IDs for testing:');
        populatedBookings.forEach((b, index) => {
            console.log(`   [${index + 1}] ${b._id}`);
        });

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding bookings:', error.message);
        process.exit(1);
    }
}

seedBookings();
