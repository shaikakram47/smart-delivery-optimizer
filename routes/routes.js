const express = require('express');
const Route = require('../models/Route');
const Driver = require('../models/Driver');
const Delivery = require('../models/Delivery');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Get all routes
router.get('/', verifyToken, async (req, res) => {
  try {
    const { driver, status, page = 1, limit = 10 } = req.query;
    const query = {};
    
    if (driver) query.driver = driver;
    if (status) query.status = status;

    const routes = await Route.find(query)
      .populate('driver', 'user licenseNumber vehicleType')
      .populate('driver.user', 'name phone')
      .populate('deliveries.delivery', 'orderNumber status pickupLocation deliveryLocation')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Route.countDocuments(query);

    res.json({
      routes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single route
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate('driver', 'user licenseNumber vehicleType currentLocation')
      .populate('driver.user', 'name phone')
      .populate('deliveries.delivery', 'orderNumber status pickupLocation deliveryLocation customer package');

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    console.error('Get route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new route
router.post('/', verifyToken, async (req, res) => {
  try {
    const routeData = req.body;
    
    // Validate driver exists
    const driver = await Driver.findById(routeData.driver);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Validate deliveries exist
    const deliveryIds = routeData.deliveries.map(d => d.delivery);
    const deliveries = await Delivery.find({ _id: { $in: deliveryIds } });
    
    if (deliveries.length !== deliveryIds.length) {
      return res.status(400).json({ message: 'Some deliveries not found' });
    }

    const route = new Route(routeData);
    await route.save();

    const populatedRoute = await Route.findById(route._id)
      .populate('driver', 'user licenseNumber vehicleType')
      .populate('driver.user', 'name phone')
      .populate('deliveries.delivery', 'orderNumber status');

    res.status(201).json(populatedRoute);
  } catch (error) {
    console.error('Create route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update route
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('driver', 'user licenseNumber vehicleType')
     .populate('driver.user', 'name phone')
     .populate('deliveries.delivery', 'orderNumber status');

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    console.error('Update route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start route
router.patch('/:id/start', verifyToken, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    if (route.status !== 'planned') {
      return res.status(400).json({ message: 'Route can only be started from planned status' });
    }

    route.status = 'active';
    route.startTime = new Date();

    // Update driver availability
    const driver = await Driver.findById(route.driver);
    if (driver) {
      driver.isAvailable = false;
      await driver.save();
    }

    // Update delivery statuses
    for (const deliveryItem of route.deliveries) {
      await Delivery.findByIdAndUpdate(deliveryItem.delivery, {
        status: 'assigned',
        assignedDriver: route.driver
      });
    }

    await route.save();

    res.json({ message: 'Route started successfully', route });
  } catch (error) {
    console.error('Start route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete route
router.patch('/:id/complete', verifyToken, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    if (route.status !== 'active') {
      return res.status(400).json({ message: 'Route must be active to complete' });
    }

    route.status = 'completed';
    route.endTime = new Date();

    // Update driver availability
    const driver = await Driver.findById(route.driver);
    if (driver) {
      driver.isAvailable = true;
      driver.currentDelivery = null;
      await driver.save();
    }

    await route.save();

    res.json({ message: 'Route completed successfully', route });
  } catch (error) {
    console.error('Complete route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete route
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    if (route.status === 'active') {
      return res.status(400).json({ message: 'Active routes cannot be deleted' });
    }

    // If route was planned, ensure deliveries are restored to pending
    if (route.deliveries?.length) {
      const ids = route.deliveries.map(d => d.delivery);
      await Delivery.updateMany(
        { _id: { $in: ids }, status: { $in: ['assigned'] } },
        { $set: { status: 'pending', assignedDriver: null } }
      );
    }

    await Route.deleteOne({ _id: route._id });
    res.json({ message: 'Route deleted successfully' });
  } catch (error) {
    console.error('Delete route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update delivery status in route
router.patch('/:id/delivery/:deliveryId/status', verifyToken, async (req, res) => {
  try {
    const { status, location, notes } = req.body;
    
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    const deliveryItem = route.deliveries.find(
      d => d.delivery.toString() === req.params.deliveryId
    );
    
    if (!deliveryItem) {
      return res.status(404).json({ message: 'Delivery not found in route' });
    }

    deliveryItem.status = status;
    deliveryItem.actualArrival = new Date();

    // Update the actual delivery status
    await Delivery.findByIdAndUpdate(req.params.deliveryId, {
      status: status,
      trackingHistory: {
        $push: {
          status,
          location: location ? {
            type: 'Point',
            coordinates: [location.longitude, location.latitude]
          } : undefined,
          notes,
          timestamp: new Date()
        }
      }
    });

    await route.save();

    res.json({ message: 'Delivery status updated successfully', route });
  } catch (error) {
    console.error('Update delivery status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get route statistics
router.get('/:id/stats', verifyToken, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    const completedDeliveries = route.deliveries.filter(d => d.status === 'completed').length;
    const totalDeliveries = route.deliveries.length;
    const completionRate = totalDeliveries > 0 ? (completedDeliveries / totalDeliveries) * 100 : 0;

    const actualDuration = route.endTime && route.startTime 
      ? (route.endTime - route.startTime) / (1000 * 60) // Convert to minutes
      : null;

    res.json({
      totalDeliveries,
      completedDeliveries,
      completionRate,
      plannedDistance: route.totalDistance,
      plannedDuration: route.totalDuration,
      actualDistance: route.actualDistance,
      actualDuration,
      optimizationScore: route.optimizationScore,
      status: route.status
    });
  } catch (error) {
    console.error('Get route stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get active routes for driver
router.get('/driver/:driverId/active', verifyToken, async (req, res) => {
  try {
    const routes = await Route.find({
      driver: req.params.driverId,
      status: { $in: ['planned', 'active'] }
    })
    .populate('deliveries.delivery', 'orderNumber status pickupLocation deliveryLocation customer')
    .sort({ createdAt: -1 });

    res.json(routes);
  } catch (error) {
    console.error('Get active routes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
