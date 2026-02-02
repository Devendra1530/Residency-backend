const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Residency Backend API',
      version: '1.0.0',
      description: 'API documentation for room management, bookings, users, etc.'
    },
    servers: [
      { url: `http://localhost:${process.env.PORT || 5000}` }
    ],
    components: {
      schemas: {
        Room: {
          type: 'object',
          properties: {
            _id: { type: 'string', description: 'MongoDB _id' },
            code: { type: 'string' },
            roomName: { type: 'string' },
            roomType: { type: 'string', enum: ['Single','Double','Suite'] },
            price: { type: 'number' },
            status: { type: 'string', enum: ['Available','Booked','Under Maintenance'] },
            description: { type: 'string' },
            facilities: { type: 'array', items: { type: 'string' } },
            maxOccupancy: { type: 'integer' },
            imageUrl: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        RoomCreateDto: {
          type: 'object',
          required: ['roomName','roomType','price'],
          properties: {
            code: { type: 'string', description: 'Optional unique code; generated if omitted' },
            roomName: { type: 'string' },
            roomType: { type: 'string', enum: ['Single','Double','Suite'] },
            price: { type: 'number' },
            description: { type: 'string' },
            facilities: { type: 'array', items: { type: 'string' } },
            maxOccupancy: { type: 'integer' },
            imageUrl: { type: 'string' }
          }
        },
        RoomUpdateDto: {
          type: 'object',
          properties: {
            roomName: { type: 'string' },
            roomType: { type: 'string', enum: ['Single','Double','Suite'] },
            price: { type: 'number' },
            description: { type: 'string' },
            facilities: { type: 'array', items: { type: 'string' } },
            maxOccupancy: { type: 'integer' },
            imageUrl: { type: 'string' },
            status: { type: 'string', enum: ['Available','Booked','Under Maintenance'] }
          }
        },
        Booking: {
          type: 'object',
          properties: {
            _id: { type: 'string', description: 'MongoDB _id' },
            roomId: { 
              type: 'object',
              properties: {
                _id: { type: 'string' },
                roomName: { type: 'string' },
                code: { type: 'string' },
                roomType: { type: 'string' },
                price: { type: 'number' }
              }
            },
            guestName: { type: 'string', description: 'Guest full name' },
            guestEmail: { type: 'string', format: 'email', description: 'Guest email address' },
            guestPhone: { type: 'string', description: 'Guest phone number' },
            checkInDate: { type: 'string', format: 'date-time', description: 'Check-in date' },
            checkOutDate: { type: 'string', format: 'date-time', description: 'Check-out date' },
            numberOfNights: { type: 'integer', description: 'Calculated number of nights' },
            totalPrice: { type: 'number', description: 'Total booking price' },
            status: { 
              type: 'string',
              enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
              description: 'Booking status'
            },
            specialRequests: { type: 'string', description: 'Special requests from guest' },
            paymentMethod: { 
              type: 'string',
              enum: ['credit_card', 'debit_card', 'bank_transfer', 'cash'],
              description: 'Payment method'
            },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'completed', 'failed'],
              description: 'Payment status'
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Service: {
          type: 'object',
          properties: {
            _id: { type: 'string', description: 'MongoDB _id' },
            serviceId: { type: 'string', description: 'Unique service identifier' },
            name: { type: 'string', description: 'Service name' },
            description: { type: 'string', description: 'Service description' },
            price: { type: 'number', description: 'Service price' },
            category: { 
              type: 'string',
              enum: ['Housekeeping', 'Food & Beverage', 'Laundry', 'Transport', 'Other'],
              description: 'Service category'
            },
            isActive: { type: 'boolean', description: 'Is service active' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        ServiceCreateDto: {
          type: 'object',
          required: ['name', 'description', 'price'],
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number', minimum: 0 },
            category: { 
              type: 'string',
              enum: ['Housekeeping', 'Food & Beverage', 'Laundry', 'Transport', 'Other']
            }
          }
        },
        ServiceUpdateDto: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number', minimum: 0 },
            category: { 
              type: 'string',
              enum: ['Housekeeping', 'Food & Beverage', 'Laundry', 'Transport', 'Other']
            },
            isActive: { type: 'boolean' }
          }
        },
        ServiceAssignment: {
          type: 'object',
          properties: {
            _id: { type: 'string', description: 'MongoDB _id' },
            assignmentId: { type: 'string', description: 'Unique assignment identifier' },
            serviceId: { 
              type: 'object',
              properties: {
                _id: { type: 'string' },
                name: { type: 'string' },
                price: { type: 'number' },
                category: { type: 'string' }
              }
            },
            serviceName: { type: 'string', description: 'Service name (denormalized)' },
            bookingId: { 
              type: 'object',
              properties: {
                _id: { type: 'string' },
                guestName: { type: 'string' },
                guestEmail: { type: 'string' },
                checkInDate: { type: 'string', format: 'date-time' },
                checkOutDate: { type: 'string', format: 'date-time' }
              }
            },
            quantity: { type: 'integer', minimum: 1, description: 'Service quantity' },
            totalPrice: { type: 'number', description: 'Total price (quantity × service price)' },
            assignedDate: { type: 'string', format: 'date-time' },
            status: { 
              type: 'string',
              enum: ['Pending', 'Completed', 'Cancelled'],
              description: 'Assignment status'
            },
            notes: { type: 'string', description: 'Additional notes' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        ServiceAssignmentCreateDto: {
          type: 'object',
          required: ['serviceId', 'bookingId', 'quantity'],
          properties: {
            serviceId: { type: 'string', description: 'Service MongoDB ID' },
            bookingId: { type: 'string', description: 'Booking MongoDB ID' },
            quantity: { type: 'integer', minimum: 1 },
            notes: { type: 'string' }
          }
        },
        ServiceAssignmentUpdateDto: {
          type: 'object',
          properties: {
            quantity: { type: 'integer', minimum: 1 },
            status: { 
              type: 'string',
              enum: ['Pending', 'Completed', 'Cancelled']
            },
            notes: { type: 'string' }
          }
        }
      }
    }
  },
  apis: ['./src/routes/**/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

function swaggerDocs(app) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  const port = process.env.PORT || 5000;
  console.log(`Swagger docs available at http://localhost:${port}/api-docs`);
}

module.exports = swaggerDocs;
