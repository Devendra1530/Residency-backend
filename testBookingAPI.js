// testBookingAPI.js - Test script to get and use Booking IDs

const BASE_URL = 'http://localhost:5000/api';

// Color codes for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    red: '\x1b[31m'
};

async function testAPI() {
    try {
        console.log(`${colors.blue}========== BOOKING API TEST ==========${colors.reset}\n`);

        // 1. Get all bookings
        console.log(`${colors.yellow}1. Fetching all bookings...${colors.reset}`);
        const bookingsRes = await fetch(`${BASE_URL}/bookings`);
        const bookings = await bookingsRes.json();
        console.log(`${colors.green}✅ Found ${bookings.length} bookings${colors.reset}\n`);

        if (bookings.length === 0) {
            console.log(`${colors.red}❌ No bookings found! Please seed the database first:${colors.reset}`);
            console.log(`   npm run seed:bookings\n`);
            return;
        }

        // 2. Display all booking IDs
        console.log(`${colors.blue}📋 Available Booking IDs:${colors.reset}`);
        bookings.forEach((booking, index) => {
            console.log(`   [${index + 1}] ID: ${booking._id}`);
            console.log(`       Guest: ${booking.guestName} (${booking.guestEmail})`);
            console.log(`       Status: ${booking.status} | Payment: ${booking.paymentStatus}\n`);
        });

        // 3. Test with first booking
        const testBookingId = bookings[0]._id;
        console.log(`${colors.yellow}2. Testing GET by ID: ${testBookingId}${colors.reset}`);
        const getRes = await fetch(`${BASE_URL}/bookings/${testBookingId}`);
        const booking = await getRes.json();
        console.log(`${colors.green}✅ Retrieved booking:${colors.reset}`);
        console.log(`   Guest: ${booking.guestName}`);
        console.log(`   Room: ${booking.roomId.roomName}`);
        console.log(`   Check-in: ${new Date(booking.checkInDate).toISOString().split('T')[0]}`);
        console.log(`   Price: $${booking.totalPrice}\n`);

        // 4. Test update booking status
        console.log(`${colors.yellow}3. Testing UPDATE status to "checked-in"...${colors.reset}`);
        const updateRes = await fetch(`${BASE_URL}/bookings/${testBookingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'checked-in' })
        });
        const updated = await updateRes.json();
        console.log(`${colors.green}✅ Updated status: ${updated.status}${colors.reset}\n`);

        // 5. Get bookings by guest email
        const testEmail = bookings[0].guestEmail;
        console.log(`${colors.yellow}4. Testing GET by email: ${testEmail}${colors.reset}`);
        const emailRes = await fetch(`${BASE_URL}/bookings/guest/${testEmail}`);
        const guestBookings = await emailRes.json();
        console.log(`${colors.green}✅ Found ${guestBookings.length} booking(s) for this guest${colors.reset}\n`);

        // 6. Get bookings by room
        const testRoomId = bookings[0].roomId._id || bookings[0].roomId;
        console.log(`${colors.yellow}5. Testing GET by Room ID: ${testRoomId}${colors.reset}`);
        const roomRes = await fetch(`${BASE_URL}/bookings/room/${testRoomId}`);
        const roomBookings = await roomRes.json();
        console.log(`${colors.green}✅ Found ${roomBookings.length} booking(s) for this room${colors.reset}\n`);

        console.log(`${colors.blue}========== TEST COMPLETE ==========${colors.reset}`);
        console.log(`\n${colors.green}Use these IDs for your tests:${colors.reset}`);
        bookings.slice(0, 3).forEach((b, i) => {
            console.log(`   Booking ${i + 1}: ${b._id}`);
        });

    } catch (error) {
        console.log(`${colors.red}❌ Error: ${error.message}${colors.reset}`);
        console.log(`\n⚠️  Make sure the server is running: npm start`);
    }
}

testAPI();
