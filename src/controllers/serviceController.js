// controllers/serviceController.js
const Service = require('../models/service');

// GET /api/services - Get all services
async function listServices(req, res) {
  try {
    const { category, isActive } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const services = await Service.find(filter)
      .sort({ category: 1, name: 1 })
      .lean();

    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services', error: error.message });
  }
}

// GET /api/services/:id - Get service by ID
async function getService(req, res) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching service', error: error.message });
  }
}

// POST /api/services - Create new service
async function createService(req, res) {
  try {
    const { name, description, price, category } = req.body;

    // Validation
    if (!name || !description || price === undefined) {
      return res.status(400).json({ message: 'Missing required fields: name, description, price' });
    }

    if (price < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    // Generate unique serviceId
    const serviceId = `SVC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const service = new Service({
      serviceId,
      name,
      description,
      price,
      category: category || 'Other',
      isActive: true
    });

    await service.save();
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: 'Error creating service', error: error.message });
  }
}

// PUT /api/services/:id - Update service
async function updateService(req, res) {
  try {
    const { name, description, price, category, isActive } = req.body;
    
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    if (name !== undefined) service.name = name;
    if (description !== undefined) service.description = description;
    if (price !== undefined) {
      if (price < 0) return res.status(400).json({ message: 'Price cannot be negative' });
      service.price = price;
    }
    if (category !== undefined) service.category = category;
    if (isActive !== undefined) service.isActive = isActive;

    await service.save();
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: 'Error updating service', error: error.message });
  }
}

// DELETE /api/services/:id - Delete service
async function deleteService(req, res) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting service', error: error.message });
  }
}

// GET /api/services/category/:category - Get services by category
async function getServicesByCategory(req, res) {
  try {
    const services = await Service.find({
      category: req.params.category,
      isActive: true
    })
      .sort({ name: 1 })
      .lean();
    
    if (services.length === 0) {
      return res.status(404).json({ message: 'No services found for this category' });
    }
    
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services', error: error.message });
  }
}

module.exports = {
  listServices,
  getService,
  createService,
  updateService,
  deleteService,
  getServicesByCategory
};
