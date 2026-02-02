# Booking API Documentation

## Overview
The Booking API allows users to create, retrieve, update, and delete hotel room bookings. It includes features for checking room availability and managing guest information.

## Base URL
```
http://localhost:5000/api/bookings
```

## Endpoints

### 1. Get All Bookings
**GET** `/api/bookings`

Returns a list of all bookings sorted by check-in date.

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "guestName": "Devendra Singh",
    "guestEmail": "devendra@gmail.com",
    "guestPhone": "+91-9876543210",
    "roomId": {
      "_id": "507f1f77bcf86cd799439012",
      "roomName": "BlueStar Room",
      "code": "R-001",
      "roomType": "Single",
      "price": 800
    },
    "checkInDate": "2025-01-10T00:00:00.000Z",
    "checkOutDate": "2025-01-12T00:00:00.000Z",
    "numberOfNights": 2,
    "totalPrice": 1600,
    "status": "confirmed",
    "specialRequests": "Non-smoking room, late checkout please",
    "paymentMethod": "credit_card",
    "paymentStatus": "completed",
    "createdAt": "2025-01-01T10:00:00.000Z",
    "updatedAt": "2025-01-01T10:00:00.000Z"
  }
]
```

---

### 2. Create a New Booking
**POST** `/api/bookings`

Creates a new booking for a guest.

**Request Body:**
```json
{
  "roomId": "507f1f77bcf86cd799439012",
  "guestName": "John Doe",
  "guestEmail": "john@example.com",
  "guestPhone": "+1-1234567890",
  "checkInDate": "2025-02-15T00:00:00Z",
  "checkOutDate": "2025-02-18T00:00:00Z",
  "specialRequests": "High floor preferred",
  "paymentMethod": "credit_card"
}
```

**Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "guestName": "John Doe",
  "guestEmail": "john@example.com",
  "guestPhone": "+1-1234567890",
  "roomId": {
    "_id": "507f1f77bcf86cd799439012",
    "roomName": "Sunrise Suite",
    "code": "R-002",
    "roomType": "Double",
    "price": 1500
  },
  "checkInDate": "2025-02-15T00:00:00.000Z",
  "checkOutDate": "2025-02-18T00:00:00.000Z",
  "numberOfNights": 3,
  "totalPrice": 4500,
  "status": "pending",
  "specialRequests": "High floor preferred",
  "paymentMethod": "credit_card",
  "paymentStatus": "pending",
  "createdAt": "2025-01-01T11:00:00.000Z",
  "updatedAt": "2025-01-01T11:00:00.000Z"
}
```

**Error Responses:**
- **400 Bad Request:** Missing required fields
- **404 Not Found:** Room not found
- **409 Conflict:** Room is already booked for the selected dates

---

### 3. Get Booking by ID
**GET** `/api/bookings/{id}`

Retrieves a specific booking by its MongoDB ID.

**Parameters:**
- `id` (path, required): Booking MongoDB _id

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "guestName": "Devendra Singh",
  "guestEmail": "devendra@gmail.com",
  "guestPhone": "+91-9876543210",
  "roomId": {
    "_id": "507f1f77bcf86cd799439012",
    "roomName": "BlueStar Room",
    "code": "R-001",
    "roomType": "Single",
    "price": 800
  },
  "checkInDate": "2025-01-10T00:00:00.000Z",
  "checkOutDate": "2025-01-12T00:00:00.000Z",
  "numberOfNights": 2,
  "totalPrice": 1600,
  "status": "confirmed",
  "specialRequests": "Non-smoking room",
  "paymentMethod": "credit_card",
  "paymentStatus": "completed",
  "createdAt": "2025-01-01T10:00:00.000Z",
  "updatedAt": "2025-01-01T10:00:00.000Z"
}
```

**Error Response:**
- **404 Not Found:** Booking not found

---

### 4. Update a Booking
**PUT** `/api/bookings/{id}`

Updates specific fields of an existing booking.

**Parameters:**
- `id` (path, required): Booking MongoDB _id

**Request Body (All fields optional):**
```json
{
  "status": "confirmed",
  "paymentStatus": "completed",
  "specialRequests": "Updated request: early check-in needed"
}
```

**Valid Status Values:**
- `pending`
- `confirmed`
- `checked-in`
- `checked-out`
- `cancelled`

**Valid Payment Status Values:**
- `pending`
- `completed`
- `failed`

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "guestName": "Devendra Singh",
  "guestEmail": "devendra@gmail.com",
  "guestPhone": "+91-9876543210",
  "roomId": {
    "_id": "507f1f77bcf86cd799439012",
    "roomName": "BlueStar Room",
    "code": "R-001",
    "roomType": "Single",
    "price": 800
  },
  "checkInDate": "2025-01-10T00:00:00.000Z",
  "checkOutDate": "2025-01-12T00:00:00.000Z",
  "numberOfNights": 2,
  "totalPrice": 1600,
  "status": "confirmed",
  "specialRequests": "Updated request: early check-in needed",
  "paymentMethod": "credit_card",
  "paymentStatus": "completed",
  "createdAt": "2025-01-01T10:00:00.000Z",
  "updatedAt": "2025-01-01T10:30:00.000Z"
}
```

---

### 5. Delete a Booking
**DELETE** `/api/bookings/{id}`

Deletes a booking permanently.

**Parameters:**
- `id` (path, required): Booking MongoDB _id

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Booking deleted successfully"
}
```

**Error Response:**
- **404 Not Found:** Booking not found

---

### 6. Get Bookings by Room
**GET** `/api/bookings/room/{roomId}`

Retrieves all bookings for a specific room.

**Parameters:**
- `roomId` (path, required): Room MongoDB _id

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "guestName": "Devendra Singh",
    "guestEmail": "devendra@gmail.com",
    "guestPhone": "+91-9876543210",
    "roomId": {
      "_id": "507f1f77bcf86cd799439012",
      "roomName": "BlueStar Room",
      "code": "R-001",
      "roomType": "Single",
      "price": 800
    },
    "checkInDate": "2025-01-10T00:00:00.000Z",
    "checkOutDate": "2025-01-12T00:00:00.000Z",
    "numberOfNights": 2,
    "totalPrice": 1600,
    "status": "confirmed",
    "paymentStatus": "completed"
  }
]
```

---

### 7. Get Bookings by Guest Email
**GET** `/api/bookings/guest/{email}`

Retrieves all bookings for a specific guest by email address.

**Parameters:**
- `email` (path, required): Guest email address

**Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "guestName": "Devendra Singh",
    "guestEmail": "devendra@gmail.com",
    "guestPhone": "+91-9876543210",
    "roomId": {
      "_id": "507f1f77bcf86cd799439012",
      "roomName": "BlueStar Room",
      "code": "R-001",
      "roomType": "Single",
      "price": 800
    },
    "checkInDate": "2025-01-10T00:00:00.000Z",
    "checkOutDate": "2025-01-12T00:00:00.000Z",
    "numberOfNights": 2,
    "totalPrice": 1600,
    "status": "confirmed",
    "paymentStatus": "completed"
  }
]
```

---

## Booking Status Workflow

```
pending → confirmed → checked-in → checked-out
         └─→ cancelled
```

## Payment Status Flow

```
pending → completed
       └─→ failed
```

## Database Schema

### Booking Collection
```javascript
{
  roomId: ObjectId (required),           // Reference to Room
  guestName: String (required),          // Guest full name
  guestEmail: String (required),         // Guest email (lowercase)
  guestPhone: String (required),         // Guest phone number
  checkInDate: Date (required),          // Check-in date
  checkOutDate: Date (required),         // Check-out date
  numberOfNights: Number (required),     // Calculated nights
  totalPrice: Number (required),         // Total booking price
  status: String (enum),                 // Booking status
  specialRequests: String,               // Optional special requests
  paymentMethod: String (enum),          // Payment method
  paymentStatus: String (enum),          // Payment status
  meta: Mixed,                           // Flexible metadata
  createdAt: Date,                       // Timestamp
  updatedAt: Date                        // Timestamp
}
```

## Testing

### Using cURL

**Create a booking:**
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "roomId": "ROOM_ID_HERE",
    "guestName": "John Doe",
    "guestEmail": "john@example.com",
    "guestPhone": "+1-1234567890",
    "checkInDate": "2025-02-15T00:00:00Z",
    "checkOutDate": "2025-02-18T00:00:00Z",
    "paymentMethod": "credit_card"
  }'
```

**Get all bookings:**
```bash
curl http://localhost:5000/api/bookings
```

**Get bookings by guest email:**
```bash
curl http://localhost:5000/api/bookings/guest/devendra@gmail.com
```

**Update a booking:**
```bash
curl -X PUT http://localhost:5000/api/bookings/BOOKING_ID \
  -H "Content-Type: application/json" \
  -d '{
    "status": "confirmed",
    "paymentStatus": "completed"
  }'
```

## Swagger UI

Access the interactive API documentation at:
```
http://localhost:5000/api-docs
```

## Quick Start Commands

```bash
# Start the development server
npm run dev

# Seed sample data
npm run seed          # Seeds 15 rooms
npm run seed:bookings # Seeds 5 sample bookings

# Start production server
npm start
```

## Notes

- Bookings automatically calculate `numberOfNights` based on check-in and check-out dates
- `totalPrice` is calculated as `numberOfNights × roomPrice`
- Duplicate bookings for the same room on overlapping dates are prevented
- Guest email is stored in lowercase for consistency
- All timestamps are in UTC/ISO format
