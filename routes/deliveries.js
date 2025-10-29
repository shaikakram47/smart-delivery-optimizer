const express = require('express');
const Delivery = require('../models/Delivery');
const Driver = require('../models/Driver');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Get all deliveries
router.get('/', verifyToken, async (req, res) => {
  try {
    const { status, driver, page = 1, limit = 10 } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (driver) query.assignedDriver = driver;

    const deliveries = await Delivery.find(query)
      .populate('assignedDriver', 'user licenseNumber vehicleType')
      .populate('assignedDriver.user', 'name phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Delivery.countDocuments(query);

    res.json({
      deliveries,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get deliveries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single delivery
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate('assignedDriver', 'user licenseNumber vehicleType')
      .populate('assignedDriver.user', 'name phone');

    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    res.json(delivery);
  } catch (error) {
    console.error('Get delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new delivery
router.post('/', verifyToken, async (req, res) => {
  try {
    const deliveryData = req.body;
    
    // Generate unique order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    deliveryData.orderNumber = orderNumber;

    const delivery = new Delivery(deliveryData);
    await delivery.save();

    res.status(201).json(delivery);
  } catch (error) {
    console.error('Create delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update delivery
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    res.json(delivery);
  } catch (error) {
    console.error('Update delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update delivery status
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status, location, notes } = req.body;
    
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    // Add to tracking history
    delivery.trackingHistory.push({
      status,
      location: location ? {
        type: 'Point',
        coordinates: [location.longitude, location.latitude]
      } : undefined,
      notes
    });

    delivery.status = status;

    // Update timestamps based on status
    if (status === 'picked_up' && !delivery.actualPickup) {
      delivery.actualPickup = new Date();
    } else if (status === 'delivered' && !delivery.actualDelivery) {
      delivery.actualDelivery = new Date();
    }

    await delivery.save();

    res.json(delivery);
  } catch (error) {
    console.error('Update delivery status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign delivery to driver
router.post('/:id/assign', verifyToken, async (req, res) => {
  try {
    const { driverId } = req.body;
    
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (!driver.isAvailable) {
      return res.status(400).json({ message: 'Driver is not available' });
    }

    delivery.assignedDriver = driverId;
    delivery.status = 'assigned';
    
    driver.isAvailable = false;
    driver.currentDelivery = delivery._id;

    await delivery.save();
    await driver.save();

    res.json({ message: 'Delivery assigned successfully', delivery });
  } catch (error) {
    console.error('Assign delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete delivery
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    // If assigned, free the driver
    if (delivery.assignedDriver) {
      await Driver.findByIdAndUpdate(delivery.assignedDriver, {
        isAvailable: true,
        currentDelivery: null
      });
    }

    await Delivery.deleteOne({ _id: delivery._id });
    res.json({ message: 'Delivery deleted successfully' });
  } catch (error) {
    console.error('Delete delivery error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get deliveries near a location
router.get('/near/:lng/:lat/:radius', verifyToken, async (req, res) => {
  try {
    const { lng, lat, radius } = req.params;
    const maxDistance = parseInt(radius) * 1000; // Convert km to meters

    const deliveries = await Delivery.find({
      'pickupLocation.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: maxDistance
        }
      },
      status: { $in: ['pending', 'assigned'] }
    });

    res.json(deliveries);
  } catch (error) {
    console.error('Get nearby deliveries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
