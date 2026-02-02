# Payment API - Quick Reference Card

## 🚀 5-Minute Setup

```bash
# 1. Get credentials from https://razorpay.com
# 2. Edit .env file
RAZORPAY_KEY_ID=your_key_here
RAZORPAY_KEY_SECRET=your_secret_here

# 3. Start server
npm start
```

---

## 📡 API Endpoints Cheat Sheet

### Create Order (Customer)
```bash
POST /api/payments/create-order
Content-Type: application/json

{
  "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6",
  "amount": 5000,
  "email": "guest@example.com",
  "phone": "9876543210"
}

Response: { order_id, key_id, amount }
```

### Verify Payment (Customer)
```bash
POST /api/payments/verify

{
  "razorpayOrderId": "order_xxx",
  "razorpayPaymentId": "pay_xxx",
  "razorpaySignature": "sig_xxx",
  "bookingId": "65f7c8d3e1f4a5c2b3d4e5f6"
}

Response: { success: true, payment }
```

### Get Payment Status (Customer)
```bash
GET /api/payments/booking/{bookingId}

Response: { payment details }
```

### Admin: List All Payments
```bash
GET /api/payments/admin/all?status=completed&limit=20&skip=0

Filters: status, startDate, endDate, limit, skip
```

### Admin: Get Statistics
```bash
GET /api/payments/admin/stats?startDate=2024-01-01&endDate=2024-01-31

Response: { stats by status, overall totals }
```

### Admin: Dashboard
```bash
GET /api/payments/admin/dashboard?days=30

Response: { daily revenue, payment methods, recent transactions }
```

### Admin: Process Refund
```bash
POST /api/payments/{paymentId}/refund

{
  "reason": "Guest cancelled",
  "amount": 2500  // optional, for partial refund
}

Response: { refund status }
```

---

## 📊 Database Fields

### Payment Model
```javascript
{
  bookingId,              // Link to booking
  razorpayOrderId,        // Unique order ID
  razorpayPaymentId,      // Payment confirmation
  razorpaySignature,      // For verification
  amount,                 // In rupees
  currency,               // "INR"
  status,                 // pending|completed|failed|refunded
  method,                 // card|upi|netbanking|etc
  email, phone,           // Customer contact
  paidAt,                 // Payment timestamp
  refundId,
  refundAmount,
  refundStatus
}
```

---

## 🔐 Security Checklist

- ✅ Signature verified with secret key
- ✅ Amount validated
- ✅ Booking existence checked
- ✅ Status validation
- ✅ No sensitive data in errors
- ✅ HTTPS ready

---

## 🧪 Quick Test

```bash
# Run automated tests
npm run test:payments

# Or test manually
curl -X GET http://localhost:4000/api/payments/admin/stats
```

---

## 💻 Frontend Integration (3 Steps)

### 1. Create Order
```javascript
const { order } = await fetch('/api/payments/create-order', {
  method: 'POST',
  body: JSON.stringify({ bookingId, amount, email, phone })
}).then(r => r.json());
```

### 2. Open Razorpay Popup
```javascript
new Razorpay({
  key: order.key_id,
  order_id: order.id,
  amount: order.amount,
  handler: (response) => verify(response)
}).open();
```

### 3. Verify Payment
```javascript
await fetch('/api/payments/verify', {
  method: 'POST',
  body: JSON.stringify({
    razorpayOrderId: response.razorpay_order_id,
    razorpayPaymentId: response.razorpay_payment_id,
    razorpaySignature: response.razorpay_signature,
    bookingId
  })
});
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| README_PAYMENTS.md | Start here |
| PAYMENT_SETUP.md | Quick start |
| PAYMENT_API.md | API reference |
| PAYMENT_IMPLEMENTATION.md | Detailed guide |
| PROJECT_STRUCTURE.md | Files overview |

---

## 🚨 Common Issues

| Issue | Fix |
|-------|-----|
| Key undefined | Check `.env` file |
| Signature fail | Verify SECRET key |
| Booking not found | Seed bookings first |
| Payment fails | Check amount matches |
| Refund fails | Only completed payments |

---

## ✨ Payment Status Lifecycle

```
pending → completed → [can refund → refunded]
       → failed    → [can retry]
       → cancelled
```

---

## 📈 Admin Dashboard Queries

```javascript
// All completed payments
GET /api/payments/admin/all?status=completed

// Last 30 days revenue
GET /api/payments/admin/dashboard?days=30

// Statistics
GET /api/payments/admin/stats

// Paginated (page 2)
GET /api/payments/admin/all?limit=20&skip=20
```

---

## 🎯 Quick Checklist

- [ ] Get Razorpay credentials
- [ ] Add to `.env` file
- [ ] Run `npm start`
- [ ] Test with `npm run test:payments`
- [ ] Integrate frontend
- [ ] Create admin dashboard
- [ ] Test payment flow
- [ ] Deploy!

---

## 📞 Help

```
Razorpay docs:  https://razorpay.com/docs/
Full API ref:   PAYMENT_API.md
Setup guide:    PAYMENT_IMPLEMENTATION.md
Test script:    npm run test:payments
```

---

**Everything is ready. Start with PAYMENT_SETUP.md!** 🚀
