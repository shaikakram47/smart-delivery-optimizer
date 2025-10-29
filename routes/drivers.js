const express = require('express');
const Driver = require('../models/Driver');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Get all drivers
router.get('/', verifyToken, async (req, res) => {
  try {
    const { available, online, page = 1, limit = 10 } = req.query;
    const query = {};
    
    if (available !== undefined) query.isAvailable = available === 'true';
    if (online !== undefined) query.isOnline = online === 'true';

    const drivers = await Driver.find(query)
      .populate('user', 'name email phone')
      .populate('currentDelivery', 'orderNumber status')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Driver.countDocuments(query);

    res.json({
      drivers,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get drivers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single driver
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('currentDelivery', 'orderNumber status pickupLocation deliveryLocation');

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json(driver);
  } catch (error) {
    console.error('Get driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new driver
router.post('/', verifyToken, async (req, res) => {
  try {
    const driverData = req.body;
    
    // Check if user exists
    const user = await User.findById(driverData.user);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if driver already exists for this user
    const existingDriver = await Driver.findOne({ user: driverData.user });
    if (existingDriver) {
      return res.status(400).json({ message: 'Driver profile already exists for this user' });
    }

    const driver = new Driver(driverData);
    await driver.save();

    const populatedDriver = await Driver.findById(driver._id)
      .populate('user', 'name email phone');

    res.status(201).json(populatedDriver);
  } catch (error) {
    console.error('Create driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update driver
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('user', 'name email phone');

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json(driver);
  } catch (error) {
    console.error('Update driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update driver location
router.patch('/:id/location', verifyToken, async (req, res) => {
  try {
    const { longitude, latitude } = req.body;
    
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    driver.currentLocation = {
      type: 'Point',
      coordinates: [longitude, latitude]
    };

    await driver.save();

    res.json({ message: 'Location updated successfully', driver });
  } catch (error) {
    console.error('Update driver location error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update driver availability
router.patch('/:id/availability', verifyToken, async (req, res) => {
  try {
    const { isAvailable, isOnline } = req.body;
    
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (isAvailable !== undefined) driver.isAvailable = isAvailable;
    if (isOnline !== undefined) driver.isOnline = isOnline;

    // If making driver unavailable, clear current delivery
    if (isAvailable === false) {
      driver.currentDelivery = null;
    }

    await driver.save();

    res.json({ message: 'Availability updated successfully', driver });
  } catch (error) {
    console.error('Update driver availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete driver
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (driver.currentDelivery) {
      return res.status(400).json({ message: 'Driver has an active delivery; complete or unassign first' });
    }

    // Unassign this driver from any deliveries still referencing it
    await (require('../models/Delivery')).updateMany(
      { assignedDriver: driver._id, status: { $in: ['pending', 'assigned'] } },
      { $set: { assignedDriver: null, status: 'pending' } }
    );

    await Driver.deleteOne({ _id: driver._id });
    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    console.error('Delete driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get drivers near a location
router.get('/near/:lng/:lat/:radius', verifyToken, async (req, res) => {
  try {
    const { lng, lat, radius } = req.params;
    const maxDistance = parseInt(radius) * 1000; // Convert km to meters

    const drivers = await Driver.find({
      currentLocation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: maxDistance
        }
      },
      isAvailable: true,
      isOnline: true
    }).populate('user', 'name phone');

    res.json(drivers);
  } catch (error) {
    console.error('Get nearby drivers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get driver statistics
router.get('/:id/stats', verifyToken, async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Get delivery statistics for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const Delivery = require('../models/Delivery');
    const stats = await Delivery.aggregate([
      {
        $match: {
          assignedDriver: driver._id,
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalDeliveries = stats.reduce((sum, stat) => sum + stat.count, 0);
    const completedDeliveries = stats.find(s => s._id === 'delivered')?.count || 0;

    res.json({
      totalDeliveries,
      completedDeliveries,
      successRate: totalDeliveries > 0 ? (completedDeliveries / totalDeliveries) * 100 : 0,
      rating: driver.rating,
      isOnline: driver.isOnline,
      isAvailable: driver.isAvailable
    });
  } catch (error) {
    console.error('Get driver stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
