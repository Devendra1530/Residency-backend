# Payment System - Quick Start Guide

## ✅ What's Been Implemented

Complete **Razorpay payment integration** for your residency booking backend with:

### Core Features
✅ **Order Creation** - Backend creates Razorpay orders  
✅ **Payment Verification** - Secure signature validation  
✅ **Payment Status Tracking** - Pending, Completed, Failed, Refunded  
✅ **Admin Dashboard** - View all payments with analytics  
✅ **Refund Processing** - Full and partial refunds  
✅ **Error Handling** - Comprehensive error messages  
✅ **Pagination & Filters** - Efficient data retrieval  

---

## 📁 Files Created

| File | Purpose |
|------|---------|
| `src/models/payment.js` | Payment data model |
| `src/controllers/paymentController.js` | Payment business logic |
| `src/routes/paymentRoutes.js` | API endpoints |
| `PAYMENT_API.md` | Complete API documentation |
| `PAYMENT_IMPLEMENTATION.md` | Setup & integration guide |
| `testPaymentAPI.js` | API testing script |
| `.env.example` | Configuration template |

**Modified Files:**
- `src/models/booking.js` - Added payment fields
- `src/index.js` - Registered payment routes
- `package.json` - Added razorpay dependency

---

## 🚀 Quick Setup

### 1. Install Razorpay SDK
```bash
npm install razorpay
```

### 2. Get Razorpay Credentials
1. Sign up at https://razorpay.com
2. Go to Settings → API Keys
3. Copy Key ID and Key Secret

### 3. Configure Environment
```bash
# Copy template
copy .env.example .env

# Edit .env and add your credentials:
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### 4. Start Server
```bash
npm start
```

### 5. Test Implementation
```bash
npm run seed:bookings
npm run test:payments
```

---

## 📡 Payment Flow

```
Frontend                Backend                Razorpay
   │                      │                        │
   ├─ "Pay" button ───────→ /create-order         │
   │                      ├─────────────────────→ Create Order
   │                      ←─ Return order_id ─────┤
   │                      │                        │
   ← Return order_id      │                        │
   │                      │                        │
   ├─ Open Razorpay popup ──────────────────────→ Payment form
   │  User enters payment                         │
   │                      │                        │
   ├─ Payment verified ───→ /verify              │
   │  (payment_id, sig)   ├─ Validate signature  │
   │                      ├─ Update booking      │
   │                      │                        │
   ← Success confirmation │                        │
```

---

## 🔌 API Endpoints

### Customer
```
POST   /api/payments/create-order      Create payment order
POST   /api/payments/verify             Verify payment
POST   /api/payments/failed             Record failed payment
GET    /api/payments/booking/:id        Get payment details
```

### Admin
```
GET    /api/payments/admin/all          List all payments (with filters)
GET    /api/payments/admin/stats        Payment statistics
GET    /api/payments/admin/dashboard    Dashboard analytics
POST   /api/payments/:id/refund         Process refund
```

---

## 💻 Example Usage

### Create Order
```bash
curl -X POST http://localhost:4000/api/payments/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6",
    "amount": 5000,
    "email": "guest@example.com",
    "phone": "9876543210"
  }'
```

### Verify Payment
```bash
curl -X POST http://localhost:4000/api/payments/verify \
  -H "Content-Type: application/json" \
  -d '{
    "razorpayOrderId": "order_xxx",
    "razorpayPaymentId": "pay_xxx",
    "razorpaySignature": "sig_xxx",
    "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6"
  }'
```

### Admin: Get Stats
```bash
curl http://localhost:4000/api/payments/admin/stats
```

### Admin: Get Dashboard
```bash
curl "http://localhost:4000/api/payments/admin/dashboard?days=30"
```

### Admin: List Payments
```bash
curl "http://localhost:4000/api/payments/admin/all?status=completed&limit=20"
```

---

## 📊 Database Schema

### Payment Model
- `bookingId` - Reference to booking
- `razorpayOrderId` - Order ID from Razorpay (unique)
- `razorpayPaymentId` - Payment ID after successful payment
- `razorpaySignature` - Signature for verification
- `amount` - Payment amount in rupees
- `status` - pending | completed | failed | refunded
- `method` - Payment method used
- `email`, `phone` - Customer contact
- `paidAt` - Payment timestamp
- `refundId`, `refundAmount` - Refund tracking

### Updated Booking Model
- `paymentStatus` - pending | completed | failed
- `paymentId` - Reference to Payment document
- `razorpayOrderId` - Quick lookup to order

---

## ✨ Key Features

### Order Management
- Automatic order creation with Razorpay
- Unique order IDs
- Order status tracking

### Security
- HMAC SHA256 signature verification
- Environment-based credentials
- No sensitive data in logs
- Amount validation

### Admin Features
- View all payments with pagination
- Filter by status, date range
- Payment statistics (completed, failed, pending)
- Daily revenue analytics
- Payment method distribution
- Recent transactions
- Full/partial refund processing

### Error Handling
- Validation of required fields
- Booking existence verification
- Duplicate payment prevention
- Clear error messages

---

## 📚 Documentation

- **`PAYMENT_API.md`** - Complete API reference with examples
- **`PAYMENT_IMPLEMENTATION.md`** - Setup guide and best practices
- **`testPaymentAPI.js`** - Automated API testing

---

## 🧪 Testing

Run the test script:
```bash
npm run test:payments
```

This tests:
- Order creation
- Payment details retrieval
- Admin statistics
- Admin payment list
- Admin dashboard
- Failed payment handling

---

## 🔒 Security Checklist

- ✅ Signature verification enabled
- ✅ Environment variables used for credentials
- ✅ Amount validation implemented
- ✅ Booking ownership verified
- ✅ Status validation
- ✅ Error messages don't expose sensitive data

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Key undefined" | Set RAZORPAY_KEY_ID in .env |
| "Secret undefined" | Set RAZORPAY_KEY_SECRET in .env |
| "Booking not found" | Ensure booking exists and ID is correct |
| "Signature invalid" | Check RAZORPAY_KEY_SECRET is correct |
| "Amount mismatch" | Verify amount matches booking total |

---

## 📖 Frontend Integration

Include Razorpay in your HTML:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

Then implement:
1. Call `/api/payments/create-order` on "Pay" click
2. Open Razorpay popup with order details
3. Call `/api/payments/verify` with payment response
4. Show success/failure message

See `PAYMENT_IMPLEMENTATION.md` for code examples.

---

## 🎯 Next Steps

1. **Configure Razorpay**
   - Get API keys from https://razorpay.com
   - Add to `.env` file

2. **Test Backend**
   ```bash
   npm start
   npm run test:payments
   ```

3. **Integrate Frontend**
   - Add payment form
   - Call payment endpoints
   - Handle responses

4. **Create Admin Dashboard**
   - Use `/api/payments/admin/*` endpoints
   - Display payment statistics
   - Add refund functionality

---

## 📞 Support

- Razorpay Documentation: https://razorpay.com/docs/
- API Endpoints: Documented in `PAYMENT_API.md`
- Swagger UI: http://localhost:4000/api-docs (when running)

---

**Your payment system is production-ready! 🎉**
