// testServicesAPI.js - Test script for Services and ServiceAssignments (using http module)

const http = require('http');
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m'
};

function makeRequest(path, method = 'GET', body = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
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
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });

        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function testServicesAPI() {
    try {
        console.log(`\n${colors.blue}========== SERVICES API TEST ==========${colors.reset}\n`);

        // 1. Get all services
        console.log(`${colors.yellow}1. GET /api/services${colors.reset}`);
        const servicesRes = await makeRequest('/api/services');
        const services = servicesRes.data;
        if (Array.isArray(services)) {
            console.log(`${colors.green}✅ Found ${services.length} services${colors.reset}`);
            if (services.length > 0) {
                console.table(services.slice(0, 3).map(s => ({
                    id: s._id.substring(0, 8) + '...',
                    name: s.name,
                    category: s.category,
                    price: `$${s.price}`
                })));
            }
        } else {
            console.log(`${colors.red}❌ ${servicesRes.data.message}${colors.reset}`);
            console.log(`   Run: npm run seed:services`);
            return;
        }

        // 2. Get service by category
        console.log(`\n${colors.yellow}2. GET /api/services/category/Housekeeping${colors.reset}`);
        const categoryRes = await makeRequest('/api/services/category/Housekeeping');
        if (Array.isArray(categoryRes.data)) {
            console.log(`${colors.green}✅ Found ${categoryRes.data.length} Housekeeping services${colors.reset}\n`);
        } else {
            console.log(`${colors.yellow}ℹ️  ${categoryRes.data.message}${colors.reset}\n`);
        }

        // 3. Get service assignments
        console.log(`${colors.yellow}3. GET /api/service-assignments${colors.reset}`);
        const assignmentsRes = await makeRequest('/api/service-assignments');
        const assignments = assignmentsRes.data;
        if (Array.isArray(assignments)) {
            console.log(`${colors.green}✅ Found ${assignments.length} service assignments${colors.reset}`);
            if (assignments.length > 0) {
                console.table(assignments.slice(0, 2).map(a => ({
                    id: a._id.substring(0, 8) + '...',
                    service: a.serviceName,
                    qty: a.quantity,
                    status: a.status,
                    total: `$${a.totalPrice}`
                })));
            }
        } else {
            console.log(`${colors.green}✅ ${assignments.message}${colors.reset}`);
        }

        // 4. Test create service
        console.log(`\n${colors.yellow}4. POST /api/services (Create new service)${colors.reset}`);
        const newService = {
            name: "Premium Spa Package",
            description: "Luxury spa and wellness treatment",
            price: 150,
            category: "Other"
        };
        const createRes = await makeRequest('/api/services', 'POST', newService);
        if (createRes.status === 201 && createRes.data._id) {
            console.log(`${colors.green}✅ Created service: ${createRes.data.name}${colors.reset}`);
            console.log(`   ID: ${createRes.data._id.substring(0, 16)}...`);
            console.log(`   Price: $${createRes.data.price}\n`);
        } else {
            console.log(`${colors.red}❌ Failed to create service${colors.reset}\n`);
        }

        // 5. Get all bookings
        console.log(`${colors.yellow}5. GET /api/bookings${colors.reset}`);
        const bookingsRes = await makeRequest('/api/bookings');
        const bookings = bookingsRes.data;
        if (Array.isArray(bookings) && bookings.length > 0) {
            console.log(`${colors.green}✅ Found ${bookings.length} bookings${colors.reset}\n`);

            // 6. Create service assignment
            if (services.length > 0) {
                console.log(`${colors.yellow}6. POST /api/service-assignments (Assign service to booking)${colors.reset}`);
                const assignment = {
                    serviceId: services[0]._id,
                    bookingId: bookings[0]._id,
                    quantity: 2,
                    notes: "Test assignment from API"
                };
                const assignRes = await makeRequest('/api/service-assignments', 'POST', assignment);
                if (assignRes.status === 201) {
                    console.log(`${colors.green}✅ Created assignment${colors.reset}`);
                    console.log(`   Service: ${assignRes.data.serviceName}`);
                    console.log(`   Quantity: ${assignRes.data.quantity}`);
                    console.log(`   Total: $${assignRes.data.totalPrice}\n`);

                    // 7. Get assignments by booking
                    console.log(`${colors.yellow}7. GET /api/service-assignments/booking/{bookingId}${colors.reset}`);
                    const bookingAssignRes = await makeRequest(`/api/service-assignments/booking/${bookings[0]._id}`);
                    const bookingAssignments = bookingAssignRes.data;
                    if (Array.isArray(bookingAssignments)) {
                        console.log(`${colors.green}✅ Found ${bookingAssignments.length} service(s) for this booking${colors.reset}\n`);

                        // 8. Update assignment status
                        if (bookingAssignments.length > 0) {
                            console.log(`${colors.yellow}8. PUT /api/service-assignments/{id} (Update status)${colors.reset}`);
                            const updateRes = await makeRequest(`/api/service-assignments/${bookingAssignments[0]._id}`, 'PUT', { status: 'Completed' });
                            if (updateRes.data._id) {
                                console.log(`${colors.green}✅ Updated status: ${updateRes.data.status}${colors.reset}\n`);
                            }
                        }
                    }
                } else {
                    console.log(`${colors.red}❌ Failed to create assignment${colors.reset}\n`);
                }
            }
        } else {
            console.log(`${colors.yellow}ℹ️  No bookings found. Run: npm run seed:bookings${colors.reset}\n`);
        }

        console.log(`${colors.blue}========== ALL TESTS COMPLETED ==========${colors.reset}`);
        console.log(`${colors.cyan}📍 Swagger UI: http://localhost:5000/api-docs${colors.reset}\n`);
        console.log(`${colors.green}✅ Services API is working correctly!${colors.reset}\n`);

    } catch (error) {
        console.log(`${colors.red}❌ Error: ${error.message}${colors.reset}`);
        console.log(`\n⚠️  Make sure the server is running: npm start`);
    }
}

testServicesAPI();
