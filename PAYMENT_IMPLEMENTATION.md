# Payment System Implementation - Complete Guide

## What's Been Implemented

Your backend now has a complete payment processing system using Razorpay with admin dashboard capabilities.

### Files Created/Modified

#### New Files:
1. **`src/models/payment.js`** - Payment data model with Razorpay integration
2. **`src/controllers/paymentController.js`** - All payment logic and business rules
3. **`src/routes/paymentRoutes.js`** - API endpoints for payments
4. **`PAYMENT_API.md`** - Complete API documentation
5. **`testPaymentAPI.js`** - API testing script
6. **`.env.example`** - Environment configuration template

#### Modified Files:
1. **`src/models/booking.js`** - Added payment tracking fields
2. **`src/index.js`** - Registered payment routes
3. **`package.json`** - Added razorpay dependency and test script

---

## Setup Instructions

### Step 1: Install Dependencies
```bash
cd e:\Resideny-app\Residency-backend
npm install
```

### Step 2: Configure Razorpay Credentials
1. Go to https://razorpay.com and sign up/login
2. Navigate to Settings → API Keys
3. Copy your Key ID and Key Secret
4. Update your `.env` file:

```bash
# Create .env from .env.example
copy .env.example .env
```

Edit `.env`:
```env
MONGO_URI=mongodb://localhost:27017/residency-db
PORT=4000

# Add your Razorpay credentials
RAZORPAY_KEY_ID=your_actual_key_id
RAZORPAY_KEY_SECRET=your_actual_key_secret
```

### Step 3: Start the Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

### Step 4: Test the Implementation
```bash
# First, seed some bookings (if not already done)
npm run seed:bookings

# Then test payment endpoints
npm run test:payments
```

---

## System Architecture

### Payment Flow Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                    PAYMENT FLOW                             │
└─────────────────────────────────────────────────────────────┘

FRONTEND                          BACKEND                   RAZORPAY
   │                               │                          │
   ├─ Click "Pay" ─────────────────→ /api/payments/create-order
   │                               │                          │
   │                               ├─ Create Payment record   │
   │                               │                          │
   │                               ├─────────────────────────→ Create Order
   │                               │                          │
   │                               ←───── Return order_id ────┤
   │                               │                          │
   ←─ Return Order Details ────────┤                          │
   │                               │                          │
   ├─ Open Razorpay Popup ────────────────────────────────────→
   │                               │                          │
   │                               │     User enters payment  │
   │                               │     information          │
   │                               │                          │
   │ Razorpay processes payment...                            │
   │                               │                          │
   ├─ Send payment response ──────→ /api/payments/verify
   │  (payment_id, signature)      │                          │
   │                               ├─ Verify Signature       │
   │                               │                          │
   │                               ├─ Check with Razorpay    │
   │                               │                          │
   │                               ├─ Update Payment status  │
   │                               │                          │
   │                               ├─ Update Booking status  │
   │                               │                          │
   │ ←─ Return Success ────────────┤                          │
   │                               │                          │
   └───────────────────────────────────────────────────────────┘

ADMIN DASHBOARD
   │
   └─ View all payments with filters
   └─ View payment statistics (status breakdown, revenue)
   └─ View daily revenue chart
   └─ View payment methods distribution
   └─ Process refunds
```

---

## Database Schema

### Payment Collection Structure
```
Payment {
  _id: ObjectId
  bookingId: ObjectId (Reference to Booking)
  
  // Razorpay identifiers
  razorpayOrderId: String (unique)
  razorpayPaymentId: String (from successful payment)
  razorpaySignature: String (for verification)
  
  // Payment details
  amount: Number (in rupees)
  currency: String (default: INR)
  status: String (pending | completed | failed | refunded)
  method: String (credit_card | debit_card | upi | netbanking | wallet | emi)
  
  // Customer info
  email: String
  phone: String
  
  // Service charges
  serviceCharge: Number
  taxAmount: Number
  
  // Error tracking
  failureReason: String
  
  // Refund details
  refundId: String
  refundAmount: Number
  refundReason: String
  refundStatus: String (no_refund | partial_refund | full_refund)
  
  // Timestamps
  paidAt: Date
  refundedAt: Date
  createdAt: Date
  updatedAt: Date
}
```

### Updated Booking Collection
```
Booking {
  // ... existing fields ...
  paymentStatus: String (pending | completed | failed)
  paymentId: ObjectId (Reference to Payment)
  razorpayOrderId: String (for quick lookup)
  // ... other fields ...
}
```

---

## API Endpoints Quick Reference

### Customer Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/payments/create-order` | Create payment order |
| POST | `/api/payments/verify` | Verify successful payment |
| POST | `/api/payments/failed` | Record failed payment |
| GET | `/api/payments/booking/:bookingId` | Get payment status |

### Admin Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/payments/admin/all` | List all payments with filters |
| GET | `/api/payments/admin/stats` | Get payment statistics |
| GET | `/api/payments/admin/dashboard` | Get dashboard analytics |
| POST | `/api/payments/:paymentId/refund` | Process refund |

---

## Implementation Examples

### Example 1: Create Order (from Frontend)
```javascript
// React/Vue Component
async function initiatePayment(bookingId, amount, email, phone) {
  try {
    // Step 1: Create order on backend
    const response = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId,
        amount,
        email,
        phone
      })
    });

    const { success, order } = await response.json();
    
    if (!success) {
      throw new Error('Order creation failed');
    }

    // Step 2: Open Razorpay checkout
    openRazorpayCheckout(order, bookingId);
  } catch (error) {
    console.error('Payment error:', error);
    showErrorMessage('Payment failed. Please try again.');
  }
}
```

### Example 2: Verify Payment (from Frontend)
```javascript
async function verifyRazorpayPayment(paymentResponse, bookingId) {
  try {
    const response = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpayOrderId: paymentResponse.razorpay_order_id,
        razorpayPaymentId: paymentResponse.razorpay_payment_id,
        razorpaySignature: paymentResponse.razorpay_signature,
        bookingId
      })
    });

    const result = await response.json();
    
    if (result.success) {
      showSuccessMessage('Payment successful! Booking confirmed.');
      redirectToBookingConfirmation(bookingId);
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('Verification error:', error);
    showErrorMessage('Payment verification failed');
  }
}
```

### Example 3: Admin Dashboard (View Payments)
```javascript
// Get all completed payments with pagination
async function fetchPaymentList(status = 'completed', limit = 20, skip = 0) {
  const query = new URLSearchParams({
    status,
    limit,
    skip
  });

  const response = await fetch(`/api/payments/admin/all?${query}`);
  const { data, pagination } = await response.json();
  
  return {
    payments: data,
    total: pagination.total,
    pages: pagination.pages
  };
}

// Get payment statistics
async function fetchPaymentStats(startDate, endDate) {
  const query = new URLSearchParams({
    startDate,
    endDate
  });

  const response = await fetch(`/api/payments/admin/stats?${query}`);
  const { stats, overall } = await response.json();
  
  return {
    statusBreakdown: stats,
    summary: overall
  };
}

// Get dashboard data
async function fetchDashboard(days = 30) {
  const response = await fetch(`/api/payments/admin/dashboard?days=${days}`);
  const { dashboard } = await response.json();
  
  return dashboard;
}
```

### Example 4: Process Refund (Admin)
```javascript
async function requestRefund(paymentId, reason, amount = null) {
  const body = { reason };
  if (amount) {
    body.amount = amount; // for partial refund
  }

  const response = await fetch(`/api/payments/${paymentId}/refund`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const result = await response.json();
  
  if (result.success) {
    console.log('Refund processed:', result.refund);
  } else {
    console.error('Refund failed:', result.message);
  }
}
```

---

## Testing

### Run API Tests
```bash
npm run test:payments
```

This script will:
- ✅ Fetch all bookings
- ✅ Create a payment order
- ✅ Test getting payment details
- ✅ Test admin statistics endpoint
- ✅ Test admin all payments endpoint with filters
- ✅ Test admin dashboard endpoint
- ✅ Test failed payment recording

---

## Key Features Implemented

### ✅ Order Management
- Create unique Razorpay orders
- Track order status
- Automatic payment record creation

### ✅ Payment Verification
- HMAC SHA256 signature validation
- Secure payment confirmation
- Booking status updates

### ✅ Admin Dashboard
- View all payments with filters
- Payment statistics (by status)
- Revenue tracking
- Daily revenue breakdown
- Payment method distribution
- Recent transactions

### ✅ Refund Management
- Full refund processing
- Partial refund support
- Automatic booking cancellation on full refund

### ✅ Error Handling
- Comprehensive error messages
- Payment failure tracking
- Validation checks

### ✅ Security
- Secret key verification
- HTTPS ready
- Environment variable protection
- Amount validation

---

## Common Issues & Solutions

### Issue: "RAZORPAY_KEY_ID is undefined"
**Solution**: Ensure `.env` file exists with:
```env
RAZORPAY_KEY_ID=your_key_here
RAZORPAY_KEY_SECRET=your_secret_here
```

### Issue: "Order creation fails with Booking not found"
**Solution**: Use existing booking IDs. Seed bookings first:
```bash
npm run seed:bookings
```

### Issue: "Payment verification fails - Invalid signature"
**Solution**: 
- Verify RAZORPAY_KEY_SECRET is correct
- Ensure razorpayOrderId matches the order created
- Check signature calculation

### Issue: "Cannot refund - Payment not completed"
**Solution**: Only completed payments can be refunded. Check payment status.

---

## Performance Optimization

### Indexing Strategy
The Payment model includes the following indexes for fast queries:
- `razorpayOrderId` - Quick order lookup
- `bookingId` - Fetch payments by booking
- `status` - Filter by payment status
- `createdAt` - Sort by date

### Pagination
All admin endpoints support pagination:
```javascript
// Fetch 20 payments, skip first 40
GET /api/payments/admin/all?limit=20&skip=40
```

### Date Range Filtering
Filter payments by date range:
```javascript
GET /api/payments/admin/all?startDate=2024-01-01&endDate=2024-01-31
```

---

## Frontend Integration Checklist

- [ ] Include Razorpay script in HTML: `<script src="https://checkout.razorpay.com/v1/checkout.js"></script>`
- [ ] Handle payment button click → Call `/api/payments/create-order`
- [ ] Open Razorpay popup with order details
- [ ] Capture payment response → Call `/api/payments/verify`
- [ ] Show success/failure message
- [ ] Create admin dashboard with payment data from `/api/payments/admin/*` endpoints
- [ ] Add refund functionality in admin panel

---

## Next Steps

1. **Get Razorpay Credentials**
   - Sign up at https://razorpay.com
   - Add Key ID and Secret to `.env`

2. **Update Environment**
   - Copy `.env.example` to `.env`
   - Add your Razorpay credentials

3. **Start Backend**
   ```bash
   npm install
   npm start
   ```

4. **Frontend Integration**
   - Implement payment form
   - Add Razorpay popup
   - Call backend endpoints

5. **Admin Dashboard**
   - Create admin dashboard UI
   - Fetch data from `/api/payments/admin/*` endpoints
   - Add refund functionality

---

## Support & Documentation

- Razorpay Docs: https://razorpay.com/docs/
- API Swagger Docs: Available at `/api-docs` when server is running
- Complete API Reference: See `PAYMENT_API.md`

---

**Your payment system is ready! 🎉**
