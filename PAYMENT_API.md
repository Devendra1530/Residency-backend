# Payment API Implementation Guide

## Overview
Complete payment processing system using Razorpay for booking rooms and services. Admin dashboard to track all payment statuses.

## System Flow

### 1. Order Creation (Backend)
- **Endpoint**: `POST /api/payments/create-order`
- Frontend sends booking details
- Backend creates Razorpay order and receives `order_id`
- Order is saved in Payment collection with `pending` status

### 2. Checkout (Frontend)
- Frontend opens Razorpay popup with:
  - `order_id` (from backend)
  - Amount (Room charge + Services)
  - Customer email
  - Customer phone

### 3. Payment Gateway
- User enters payment details on Razorpay's secure page
- Supported methods: Credit Card, Debit Card, UPI, Netbanking, Wallet

### 4. Verification (Backend)
- **Endpoint**: `POST /api/payments/verify`
- Frontend sends: `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`
- Backend verifies signature with Razorpay key
- Updates Payment status to `completed`
- Updates Booking status to `confirmed`
- Returns payment confirmation

### 5. Success
- Booking marked as "Paid" in database
- Payment record updated with payment ID and timestamp
- Confirmation sent to guest

## Database Schema

### Payment Collection
```javascript
{
  bookingId: ObjectId,           // Reference to booking
  razorpayOrderId: String,       // Unique order ID from Razorpay
  razorpayPaymentId: String,     // Payment ID after successful payment
  razorpaySignature: String,     // Signature for verification
  amount: Number,                // Amount in rupees
  currency: String,              // Default: INR
  status: String,                // pending | completed | failed | refunded
  method: String,                // credit_card | debit_card | upi | etc
  email: String,                 // Customer email
  phone: String,                 // Customer phone
  paidAt: Date,                  // Payment completion timestamp
  failureReason: String,         // If failed
  refundId: String,              // Razorpay refund ID
  refundAmount: Number,          // Refunded amount
  refundStatus: String,          // no_refund | partial_refund | full_refund
  refundedAt: Date,              // Refund timestamp
  createdAt: Date,
  updatedAt: Date
}
```

### Updated Booking Collection
```javascript
{
  // ... existing fields ...
  paymentStatus: String,          // pending | completed | failed
  paymentId: ObjectId,            // Reference to Payment document
  razorpayOrderId: String,        // Quick reference to order
  // ... other fields ...
}
```

## API Endpoints

### Customer Endpoints

#### 1. Create Payment Order
```
POST /api/payments/create-order
Content-Type: application/json

{
  "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6",
  "amount": 5000,
  "email": "guest@example.com",
  "phone": "9876543210"
}

Response (201):
{
  "success": true,
  "order": {
    "id": "order_xxxxxxxxxxxxxx",
    "amount": 500000,          // In paise
    "currency": "INR",
    "key_id": "rzp_live_xxxxx",
    "email": "guest@example.com",
    "phone": "9876543210",
    "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6"
  }
}
```

#### 2. Verify Payment
```
POST /api/payments/verify
Content-Type: application/json

{
  "razorpayOrderId": "order_xxxxxxxxxxxxxx",
  "razorpayPaymentId": "pay_xxxxxxxxxxxxxx",
  "razorpaySignature": "9ef4dffbfd84f1318f6739a3ce19f9d85851857ae648f114332d8401e0949a3d",
  "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6"
}

Response (200):
{
  "success": true,
  "message": "Payment verified successfully",
  "payment": {
    "id": "65f7c8d3e1f4a5c2b3d4e5f6",
    "status": "completed",
    "amount": 5000,
    "razorpayPaymentId": "pay_xxxxxxxxxxxxxx",
    "paidAt": "2024-01-06T10:30:00Z"
  }
}
```

#### 3. Handle Failed Payment
```
POST /api/payments/failed
Content-Type: application/json

{
  "razorpayOrderId": "order_xxxxxxxxxxxxxx",
  "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6",
  "reason": "User cancelled payment"
}

Response (200):
{
  "success": true,
  "message": "Payment failure recorded"
}
```

#### 4. Get Payment Details
```
GET /api/payments/booking/{bookingId}

Response (200):
{
  "success": true,
  "payment": {
    "_id": "65f7c8d3e1f4a5c2b3d4e5f6",
    "bookingId": {...},
    "razorpayOrderId": "order_xxxxxxxxxxxxxx",
    "amount": 5000,
    "status": "completed",
    "paidAt": "2024-01-06T10:30:00Z",
    ...
  }
}
```

### Admin Endpoints

#### 1. Get All Payments (with filters)
```
GET /api/payments/admin/all?status=completed&limit=20&skip=0&startDate=2024-01-01&endDate=2024-01-31

Parameters:
  - status: pending | completed | failed | refunded (optional)
  - startDate: ISO date string (optional)
  - endDate: ISO date string (optional)
  - limit: number (default: 50)
  - skip: number (default: 0)

Response (200):
{
  "success": true,
  "data": [
    {
      "_id": "65f7c8d3e1f4a5c2b3d4e5f6",
      "bookingId": {...},
      "razorpayOrderId": "order_xxxxxxxxxxxxxx",
      "amount": 5000,
      "status": "completed",
      "method": "card",
      "paidAt": "2024-01-06T10:30:00Z",
      ...
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 20,
    "skip": 0,
    "pages": 8
  }
}
```

#### 2. Get Payment Statistics
```
GET /api/payments/admin/stats?startDate=2024-01-01&endDate=2024-01-31

Response (200):
{
  "success": true,
  "stats": [
    {
      "_id": "completed",
      "count": 42,
      "totalAmount": 210000
    },
    {
      "_id": "failed",
      "count": 5,
      "totalAmount": 25000
    },
    {
      "_id": "pending",
      "count": 3,
      "totalAmount": 15000
    }
  ],
  "overall": {
    "totalPayments": 50,
    "totalRevenue": 250000,
    "completedPayments": 42,
    "failedPayments": 5,
    "pendingPayments": 3,
    "totalRefunded": 0
  }
}
```

#### 3. Get Payment Dashboard
```
GET /api/payments/admin/dashboard?days=30

Response (200):
{
  "success": true,
  "dashboard": {
    "dailyRevenue": [
      {
        "_id": "2024-01-01",
        "revenue": 15000,
        "count": 3
      },
      {
        "_id": "2024-01-02",
        "revenue": 25000,
        "count": 5
      }
    ],
    "paymentMethods": [
      {
        "_id": "card",
        "count": 35,
        "amount": 175000
      },
      {
        "_id": "upi",
        "count": 7,
        "amount": 35000
      }
    ],
    "recentTransactions": [
      {
        "_id": "65f7c8d3e1f4a5c2b3d4e5f6",
        "bookingId": {...},
        "amount": 5000,
        "status": "completed",
        "paidAt": "2024-01-06T10:30:00Z"
      }
    ]
  }
}
```

#### 4. Process Refund
```
POST /api/payments/{paymentId}/refund

{
  "reason": "Guest cancelled booking",
  "amount": 5000  // Optional: for partial refund. Omit for full refund
}

Response (200):
{
  "success": true,
  "message": "Refund processed successfully",
  "refund": {
    "id": "rfnd_xxxxxxxxxxxxxx",
    "amount": 5000,
    "status": "processed"
  }
}
```

## Razorpay Integration Steps

### 1. Get Razorpay Credentials
1. Sign up at https://razorpay.com
2. Go to Settings → API Keys
3. Copy Key ID and Key Secret

### 2. Environment Setup
```bash
# Copy .env.example to .env
cp .env.example .env

# Add your Razorpay credentials
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

## Frontend Integration Example

### Vue.js / React Example

```javascript
// Step 1: Create order
const createPaymentOrder = async (bookingId, amount, email, phone) => {
  const response = await fetch('/api/payments/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId, amount, email, phone })
  });
  return response.json();
};

// Step 2: Open Razorpay popup and handle payment
const handlePayment = async (bookingId, amount, email, phone) => {
  const { order } = await createPaymentOrder(bookingId, amount, email, phone);
  
  const options = {
    key: order.key_id,
    amount: order.amount,
    currency: order.currency,
    order_id: order.id,
    customer_notifcation: 1,
    handler: async (response) => {
      // Step 3: Verify payment on backend
      const verification = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          bookingId
        })
      });
      
      const result = await verification.json();
      if (result.success) {
        // Payment successful
        alert('Payment successful!');
      }
    },
    prefill: {
      email: email,
      contact: phone
    },
    theme: { color: '#3399cc' }
  };
  
  const rzp = new Razorpay(options);
  rzp.open();
};
```

## Key Features

✅ **Order Creation**: Unique order ID from Razorpay  
✅ **Payment Verification**: HMAC SHA256 signature validation  
✅ **Status Tracking**: Pending, Completed, Failed, Refunded  
✅ **Admin Dashboard**: View all payments, statistics, and daily revenue  
✅ **Refund Processing**: Full and partial refunds  
✅ **Payment Methods**: Multiple payment options supported  
✅ **Error Handling**: Comprehensive error messages  
✅ **Pagination**: Handle large datasets efficiently  
✅ **Date Filtering**: Filter payments by date range  

## Security Considerations

1. **Signature Verification**: All payments verified using Razorpay secret key
2. **Amount Validation**: Verify amount matches booking total
3. **Booking Verification**: Validate booking exists and isn't already paid
4. **HTTPS Only**: Use HTTPS in production
5. **Environment Variables**: Never commit API keys to version control
6. **Error Messages**: Don't expose sensitive information in error responses

## Testing

See `testPaymentAPI.js` for comprehensive API testing examples.

```bash
node testPaymentAPI.js
```

## Troubleshooting

### Order Creation Fails
- Check RAZORPAY_KEY_ID is set correctly
- Verify booking exists and is not already paid
- Ensure amount is a valid number

### Verification Fails
- Verify RAZORPAY_KEY_SECRET is correct
- Check signature calculation
- Ensure razorpayOrderId matches the created order

### Refund Issues
- Only completed payments can be refunded
- Verify payment has razorpayPaymentId
- Check Razorpay account has sufficient balance

## Support
For Razorpay support: https://razorpay.com/support
