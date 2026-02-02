# Residency Backend - Booking Feature Implementation Summary

## ✅ Completed Tasks

### 1. Database Model (Booking)
**File:** `src/models/booking.js`

The Booking model includes:
- Guest Information: name, email, phone
- Room Reference: links to Room model
- Booking Dates: check-in, check-out
- Price Calculation: total price, per-night rate, number of nights
- Status Management: pending, confirmed, checked-in, checked-out, cancelled
- Payment Tracking: method and status
- Automatic timestamps (createdAt, updatedAt)
- Database indexes for optimal queries

**Sample Document:**
```json
{
  "roomId": "ObjectId",
  "guestName": "Devendra Singh",
  "guestEmail": "devendra@gmail.com",
  "guestPhone": "+91-9876543210",
  "checkInDate": "2025-01-10",
  "checkOutDate": "2025-01-12",
  "numberOfNights": 2,
  "totalPrice": 1600,
  "status": "confirmed",
  "paymentMethod": "credit_card",
  "paymentStatus": "completed"
}
```

---

### 2. Controller Logic (BookingController)
**File:** `src/controllers/bookingController.js`

Implemented functions:
1. **listBookings()** - GET all bookings with room details
2. **getBooking()** - GET single booking by ID
3. **createBooking()** - POST new booking with validations:
   - Required field validation
   - Date validation (checkout > checkin)
   - Room existence check
   - Conflict detection (preventing double bookings)
   - Automatic price calculation
4. **updateBooking()** - PUT to update status, payment, and notes
5. **deleteBooking()** - DELETE booking
6. **getBookingsByRoom()** - GET all bookings for a room
7. **getBookingsByGuest()** - GET all bookings by guest email

---

### 3. REST API Routes with Swagger
**File:** `src/routes/bookingRoutes.js`

Endpoints:
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings` | List all bookings |
| POST | `/api/bookings` | Create new booking |
| GET | `/api/bookings/{id}` | Get booking by ID |
| PUT | `/api/bookings/{id}` | Update booking |
| DELETE | `/api/bookings/{id}` | Delete booking |
| GET | `/api/bookings/room/{roomId}` | Get bookings for room |
| GET | `/api/bookings/guest/{email}` | Get bookings by guest email |

All endpoints include:
- Comprehensive Swagger documentation
- Request/response examples
- Parameter descriptions
- Error handling documentation

---

### 4. Server Integration
**File:** `src/index.js`

Updated to include:
```javascript
const bookingRoutes = require('./routes/bookingRoutes');
app.use('/api/bookings', bookingRoutes);
```

---

### 5. Data Seeding
**Files:** 
- `src/seed/seedRooms.js` - Seeds 15 sample rooms
- `src/seed/seedBookings.js` - Seeds 5 sample bookings

**Package.json scripts:**
```json
{
  "seed": "node src/seed/seedRooms.js",
  "seed:bookings": "node src/seed/seedBookings.js"
}
```

**Seeded Booking Data:**
| Guest | Email | Check-In | Check-Out | Room | Status | Total |
|-------|-------|----------|-----------|------|--------|-------|
| Devendra Singh | devendra@gmail.com | 2025-01-10 | 2025-01-12 | BlueStar Room | Confirmed | $1600 |
| Priya Sharma | priya.sharma@gmail.com | 2025-01-15 | 2025-01-18 | Sunrise Suite | Confirmed | $3000 |
| Raj Patel | raj.patel@gmail.com | 2025-01-20 | 2025-01-22 | Emerald | Pending | $2800 |
| Anita Verma | anita.verma@gmail.com | 2025-02-01 | 2025-02-05 | Lakeview | Confirmed | $3200 |
| Kumar Gupta | kumar.gupta@gmail.com | 2025-02-10 | 2025-02-12 | Orchid | Confirmed | $1800 |

---

### 6. API Documentation
**File:** `BOOKING_API.md`

Complete API documentation including:
- Base URL and endpoint descriptions
- Request/response examples
- Status and payment status workflows
- Database schema details
- cURL examples for testing
- Quick start commands

---

## 🚀 How to Use

### 1. Start the Server
```bash
npm run dev
```

**Expected Output:**
```
[nodemon] starting `node src/index.js`
Swagger docs available at http://localhost:5000/api-docs
Server running on http://localhost:5000
MongoDB connected successfully
```

### 2. Seed Database
```bash
# First, seed rooms
npm run seed

# Then, seed bookings
npm run seed:bookings
```

### 3. Access APIs

**Swagger UI (Interactive):**
```
http://localhost:5000/api-docs
```

**Direct API Calls:**
```bash
# Get all bookings
curl http://localhost:5000/api/bookings

# Get bookings by guest
curl http://localhost:5000/api/bookings/guest/devendra@gmail.com

# Create new booking
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "roomId": "ROOM_ID",
    "guestName": "John Doe",
    "guestEmail": "john@example.com",
    "guestPhone": "+1-1234567890",
    "checkInDate": "2025-02-20T00:00:00Z",
    "checkOutDate": "2025-02-23T00:00:00Z",
    "paymentMethod": "credit_card"
  }'
```

---

## 📊 MongoDB Database Status

✅ **MongoDB Connection:** Connected successfully
✅ **Rooms Collection:** 15 documents seeded
✅ **Bookings Collection:** 5 documents seeded

---

## 🔧 Features Implemented

✅ Create bookings with automatic price calculation
✅ Prevent double bookings on the same room
✅ Update booking status (pending → confirmed → checked-in → checked-out)
✅ Track payment status
✅ Store special guest requests
✅ Query bookings by room ID
✅ Query bookings by guest email
✅ Full error handling and validation
✅ Swagger/OpenAPI documentation
✅ Sample data seeding

---

## 📁 Project Structure

```
src/
├── models/
│   ├── room.js              # Room model
│   └── booking.js           # Booking model
├── controllers/
│   ├── roomController.js    # Room operations
│   └── bookingController.js # Booking operations
├── routes/
│   ├── roomRoutes.js        # Room endpoints
│   └── bookingRoutes.js     # Booking endpoints
├── config/
│   ├── db.js                # MongoDB connection
│   └── swagger.js           # Swagger setup
├── seed/
│   ├── seedRooms.js         # Room seeding script
│   └── seedBookings.js      # Booking seeding script
└── index.js                 # Main app entry point
```

---

## 🎯 Next Steps (Optional Enhancements)

1. **Authentication & Authorization** - Add JWT auth for guest/admin roles
2. **Payment Integration** - Stripe/Razorpay integration
3. **Email Notifications** - Send confirmation emails
4. **Availability Checker** - Real-time room availability API
5. **Reviews & Ratings** - Guest review system
6. **Cancellation Policy** - Refund calculations
7. **Admin Dashboard** - Booking management interface
8. **Reporting** - Occupancy and revenue reports

---

## 📞 Support

For API documentation, visit: `BOOKING_API.md`
For issues, check the error messages in the console.
