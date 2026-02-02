// testPaymentAPI.js - API Testing Script
const http = require('http');

const BASE_URL = 'http://localhost:4000';

// Test utility function
async function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// Test cases
async function runTests() {
  console.log('🧪 Payment API Testing\n');
  console.log('═'.repeat(60));

  try {
    // Test 1: Get all bookings to find one to use
    console.log('\n✅ Test 1: Get all bookings');
    let response = await makeRequest('GET', '/api/bookings');
    if (response.status !== 200) {
      console.log('❌ Failed to get bookings');
      console.log('Response:', response.body);
      return;
    }
    const bookings = response.body;
    console.log(`✓ Found ${bookings.length} bookings`);
    
    if (bookings.length === 0) {
      console.log('⚠️  No bookings found. Please seed bookings first with: npm run seed:bookings');
      return;
    }

    const bookingId = bookings[0]._id;
    const amount = bookings[0].totalPrice || 5000;
    const email = bookings[0].guestEmail || 'test@example.com';
    const phone = bookings[0].guestPhone || '9876543210';
    
    console.log(`Using booking: ${bookingId}`);
    console.log(`Amount: ${amount}, Email: ${email}, Phone: ${phone}`);

    // Test 2: Create payment order
    console.log('\n✅ Test 2: Create payment order');
    response = await makeRequest('POST', '/api/payments/create-order', {
      bookingId,
      amount,
      email,
      phone
    });
    
    if (response.status !== 201) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
      return;
    }
    
    const order = response.body.order;
    console.log('✓ Order created successfully');
    console.log(`  Order ID: ${order.id}`);
    console.log(`  Amount: ${order.amount} paise`);
    console.log(`  Currency: ${order.currency}`);
    console.log(`  Key ID: ${order.key_id ? '✓ Available' : '✗ Missing'}`);

    // Test 3: Get payment by booking
    console.log('\n✅ Test 3: Get payment details by booking');
    response = await makeRequest('GET', `/api/payments/booking/${bookingId}`);
    
    if (response.status !== 200) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
    } else {
      const payment = response.body.payment;
      console.log('✓ Payment found');
      console.log(`  Payment ID: ${payment._id}`);
      console.log(`  Status: ${payment.status}`);
      console.log(`  Amount: ${payment.amount}`);
      console.log(`  Created: ${payment.createdAt}`);
    }

    // Test 4: Create another order for payment verification test
    console.log('\n✅ Test 4: Create second order for verification test');
    response = await makeRequest('POST', '/api/payments/create-order', {
      bookingId: bookings[1]?._id || bookingId,
      amount,
      email,
      phone
    });
    
    if (response.status !== 201) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
    } else {
      const order2 = response.body.order;
      console.log('✓ Second order created');
      console.log(`  Order ID: ${order2.id}`);
      console.log('  ℹ️  In production, pass this to Razorpay and use response for verification');
    }

    // Test 5: Get admin statistics
    console.log('\n✅ Test 5: Get payment statistics (Admin)');
    response = await makeRequest('GET', '/api/payments/admin/stats');
    
    if (response.status !== 200) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
    } else {
      const stats = response.body;
      console.log('✓ Statistics retrieved');
      if (stats.stats && stats.stats.length > 0) {
        console.log('  Status breakdown:');
        stats.stats.forEach(stat => {
          console.log(`    ${stat._id}: ${stat.count} payments, Total: ₹${stat.totalAmount}`);
        });
      }
      if (stats.overall) {
        console.log('\n  Overall Stats:');
        console.log(`    Total Payments: ${stats.overall.totalPayments}`);
        console.log(`    Total Revenue: ₹${stats.overall.totalRevenue}`);
        console.log(`    Completed: ${stats.overall.completedPayments}`);
        console.log(`    Failed: ${stats.overall.failedPayments}`);
        console.log(`    Pending: ${stats.overall.pendingPayments}`);
      }
    }

    // Test 6: Get all payments with filter
    console.log('\n✅ Test 6: Get all payments (Admin) - with pagination');
    response = await makeRequest('GET', '/api/payments/admin/all?status=pending&limit=10&skip=0');
    
    if (response.status !== 200) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
    } else {
      const result = response.body;
      console.log('✓ Payments retrieved');
      console.log(`  Total pending payments: ${result.pagination?.total || 0}`);
      console.log(`  Fetched: ${result.data?.length || 0}`);
      console.log(`  Pages: ${result.pagination?.pages || 0}`);
      
      if (result.data && result.data.length > 0) {
        console.log('\n  Sample payment:');
        const p = result.data[0];
        console.log(`    ID: ${p._id}`);
        console.log(`    Order ID: ${p.razorpayOrderId}`);
        console.log(`    Status: ${p.status}`);
        console.log(`    Amount: ₹${p.amount}`);
      }
    }

    // Test 7: Get dashboard data
    console.log('\n✅ Test 7: Get payment dashboard (Admin)');
    response = await makeRequest('GET', '/api/payments/admin/dashboard?days=30');
    
    if (response.status !== 200) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
    } else {
      const dashboard = response.body.dashboard;
      console.log('✓ Dashboard data retrieved');
      console.log(`  Daily Revenue entries: ${dashboard.dailyRevenue?.length || 0}`);
      console.log(`  Payment Methods: ${dashboard.paymentMethods?.length || 0}`);
      console.log(`  Recent Transactions: ${dashboard.recentTransactions?.length || 0}`);
      
      if (dashboard.paymentMethods && dashboard.paymentMethods.length > 0) {
        console.log('\n  Payment Methods Distribution:');
        dashboard.paymentMethods.forEach(method => {
          console.log(`    ${method._id || 'Unspecified'}: ${method.count} payments`);
        });
      }
    }

    // Test 8: Test failed payment handler
    console.log('\n✅ Test 8: Record failed payment');
    response = await makeRequest('POST', '/api/payments/failed', {
      razorpayOrderId: order.id,
      bookingId,
      reason: 'User cancelled payment'
    });
    
    if (response.status !== 200) {
      console.log(`❌ Failed (Status: ${response.status})`);
      console.log('Response:', response.body);
    } else {
      console.log('✓ Failed payment recorded');
      console.log('  Message:', response.body.message);
    }

    console.log('\n' + '═'.repeat(60));
    console.log('\n✅ Payment API Tests Completed!\n');

    console.log('📝 Next Steps:');
    console.log('1. Use the Order ID from Test 2 to complete actual payment via Razorpay');
    console.log('2. After payment, use the payment response to verify payment');
    console.log('3. Admin endpoints can be accessed to view payment statistics\n');

    console.log('💡 Example verification (from frontend):');
    console.log(`\nPOST /api/payments/verify`);
    console.log(`{
  "razorpayOrderId": "${order.id}",
  "razorpayPaymentId": "pay_xxxxxxxxxxxxx",
  "razorpaySignature": "your_signature_here",
  "bookingId": "${bookingId}"
}\n`);

  } catch (error) {
    console.error('❌ Test Error:', error.message);
    console.error('Make sure the server is running: npm start');
  }
}

// Run tests
runTests().catch(console.error);
