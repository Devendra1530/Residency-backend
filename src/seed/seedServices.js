// seed/seedServices.js
const mongoose = require("mongoose");
const path = require('path');
const Service = require(path.join(__dirname, '../models/service.js'));
const ServiceAssignment = require(path.join(__dirname, '../models/serviceAssignment.js'));
const Booking = require(path.join(__dirname, '../models/booking.js'));
const connectDB = require(path.join(__dirname, '../config/db'));

const sampleServices = [
    {
        name: "Room Cleaning",
        description: "Daily housekeeping and room cleaning service",
        price: 50,
        category: "Housekeeping",
        isActive: true
    },
    {
        name: "Extra Bed Setup",
        description: "Setup of extra bed for additional guests",
        price: 30,
        category: "Housekeeping",
        isActive: true
    },
    {
        name: "Laundry Service",
        description: "Professional laundry and dry cleaning",
        price: 40,
        category: "Laundry",
        isActive: true
    },
    {
        name: "Express Laundry",
        description: "Same-day laundry service",
        price: 60,
        category: "Laundry",
        isActive: true
    },
    {
        name: "Room Service Breakfast",
        description: "Breakfast delivered to your room",
        price: 25,
        category: "Food & Beverage",
        isActive: true
    },
    {
        name: "In-Room Dining",
        description: "Full meal service in your room",
        price: 45,
        category: "Food & Beverage",
        isActive: true
    },
    {
        name: "Airport Pickup",
        description: "Transportation from airport to hotel",
        price: 35,
        category: "Transport",
        isActive: true
    },
    {
        name: "City Tour",
        description: "Guided city tour with transportation",
        price: 80,
        category: "Transport",
        isActive: true
    },
    {
        name: "Spa Massage",
        description: "Professional spa massage therapy",
        price: 70,
        category: "Other",
        isActive: true
    },
    {
        name: "Concierge Service",
        description: "Personal concierge assistance",
        price: 50,
        category: "Other",
        isActive: true
    }
];

async function seedServices() {
    try {
        await connectDB(
            process.env.MONGO_URI || "mongodb://localhost:27017/residency"
        );

        // Clear existing services and assignments
        await Service.deleteMany({});
        await ServiceAssignment.deleteMany({});

        // Generate service IDs and insert services
        const servicesToInsert = sampleServices.map((service) => ({
            ...service,
            serviceId: `SVC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        }));

        const createdServices = await Service.insertMany(servicesToInsert);
        console.log(`✅ Successfully seeded ${createdServices.length} services`);

        // Display services
        console.log('\n📋 Seeded Services:');
        console.table(createdServices.map(s => ({
            serviceId: s.serviceId,
            name: s.name,
            category: s.category,
            price: `$${s.price}`,
            isActive: s.isActive
        })));

        // Create some sample assignments for first booking
        const bookings = await Booking.find().limit(1);
        
        if (bookings.length > 0) {
            const booking = bookings[0];
            const assignmentServices = [createdServices[0], createdServices[4], createdServices[6]];
            
            const assignments = assignmentServices.map(service => ({
                assignmentId: `ASN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                serviceId: service._id,
                serviceName: service.name,
                bookingId: booking._id,
                quantity: 1,
                totalPrice: service.price,
                assignedDate: new Date(),
                status: 'Pending'
            }));

            await ServiceAssignment.insertMany(assignments);
            console.log(`\n✅ Successfully created ${assignments.length} sample service assignments`);
            console.log('\n📋 Sample Service Assignments:');
            console.table(assignments.map(a => ({
                assignmentId: a.assignmentId,
                serviceName: a.serviceName,
                quantity: a.quantity,
                totalPrice: `$${a.totalPrice}`,
                status: a.status
            })));
        }

        console.log('\n🔑 Available Service Categories:');
        console.log('   - Housekeeping');
        console.log('   - Food & Beverage');
        console.log('   - Laundry');
        console.log('   - Transport');
        console.log('   - Other');

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding services:', error.message);
        process.exit(1);
    }
}

seedServices();
