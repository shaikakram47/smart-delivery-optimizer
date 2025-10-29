const express = require('express');
const axios = require('axios');
const Delivery = require('../models/Delivery');
const Driver = require('../models/Driver');
const Route = require('../models/Route');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Fallback geocoding using OpenStreetMap Nominatim
const geocodeAddressFallback = async (address) => {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: address,
        format: 'json',
        limit: 1,
        addressdetails: 1
      },
      headers: {
        'User-Agent': 'SmartDeliveryOptimizer/1.0'
      }
    });

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        formatted_address: result.display_name
      };
    }
    throw new Error('Address not found');
  } catch (error) {
    console.error('Fallback geocoding error:', error);
    throw error;
  }
};

// Geocoding service using Google Maps API with fallback
const geocodeAddress = async (address) => {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.log('Google Maps API key not configured, using fallback');
      return await geocodeAddressFallback(address);
    }

    const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
      params: {
        address: address,
        key: apiKey
      }
    });

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      const location = response.data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng,
        formatted_address: response.data.results[0].formatted_address
      };
    }
    
    // If Google Maps fails, try fallback
    console.log('Google Maps geocoding failed, trying fallback');
    return await geocodeAddressFallback(address);
  } catch (error) {
    console.error('Google Maps geocoding error:', error);
    // Try fallback on any error
    try {
      return await geocodeAddressFallback(address);
    } catch (fallbackError) {
      console.error('All geocoding methods failed:', fallbackError);
      throw new Error('Unable to geocode address. Please check the address and try again.');
    }
  }
};

// Calculate distance between two points using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Fallback optimization using nearest neighbor algorithm
const getOptimizedRouteFallback = async (origin, destinations) => {
  const [originLng, originLat] = origin.coordinates;
  
  // Simple optimization: just create waypoint order based on distance from origin
  const waypointOrder = [];
  const remaining = destinations.map((dest, idx) => ({ 
    dest, 
    originalIndex: idx,
    lat: dest.coordinates[1],
    lng: dest.coordinates[0]
  }));
  
  let currentLat = originLat;
  let currentLng = originLng;
  
  while (remaining.length > 0) {
    let nearestIdx = 0;
    let nearestDist = calculateDistance(
      currentLat, currentLng,
      remaining[0].lat, remaining[0].lng
    );
    
    for (let i = 1; i < remaining.length; i++) {
      const dist = calculateDistance(
        currentLat, currentLng,
        remaining[i].lat, remaining[i].lng
      );
      if (dist < nearestDist) {
        nearestIdx = i;
        nearestDist = dist;
      }
    }
    
    const next = remaining.splice(nearestIdx, 1)[0];
    waypointOrder.push(next.originalIndex);
    currentLat = next.lat;
    currentLng = next.lng;
  }
  
  // Calculate approximate total distance
  let totalDistance = 0;
  let currentPoint = { lat: originLat, lng: originLng };
  
  for (const idx of waypointOrder) {
    const dest = destinations[idx];
    const dist = calculateDistance(
      currentPoint.lat, currentPoint.lng,
      dest.coordinates[1], dest.coordinates[0]
    );
    totalDistance += dist;
    currentPoint = { lat: dest.coordinates[1], lng: dest.coordinates[0] };
  }
  
  return {
    distance: totalDistance,
    duration: totalDistance * 2, // Approximate: 2 minutes per km
    waypoint_order: waypointOrder,
    legs: waypointOrder.map((idx, i) => ({
      distance: { value: i * 1000 },
      duration: { value: i * 60 }
    }))
  };
};

// Get optimized route using Google Directions API with fallback
const getOptimizedRoute = async (origin, destinations) => {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'AIzaSyBUah5NV81tWL1AIDrHwVfOV1hglaArrZ0') {
      console.log('Using fallback route optimization');
      return await getOptimizedRouteFallback(origin, destinations);
    }

    const waypoints = destinations.map(dest => 
      `${dest.coordinates[1]},${dest.coordinates[0]}`
    ).join('|');

    const response = await axios.get('https://maps.googleapis.com/maps/api/directions/json', {
      params: {
        origin: `${origin.coordinates[1]},${origin.coordinates[0]}`,
        destination: `${destinations[destinations.length - 1].coordinates[1]},${destinations[destinations.length - 1].coordinates[0]}`,
        waypoints: waypoints,
        optimize: true,
        key: apiKey
      }
    });

    if (response.data.status === 'OK') {
      const route = response.data.routes[0];
      return {
        distance: route.legs.reduce((sum, leg) => sum + leg.distance.value, 0) / 1000, // Convert to km
        duration: route.legs.reduce((sum, leg) => sum + leg.duration.value, 0) / 60, // Convert to minutes
        waypoint_order: route.waypoint_order,
        legs: route.legs
      };
    }
    throw new Error('Route optimization failed');
  } catch (error) {
    console.error('Google Maps route optimization error:', error);
    // Use fallback
    console.log('Using fallback route optimization');
    return await getOptimizedRouteFallback(origin, destinations);
  }
};

// Optimize deliveries for a driver
router.post('/optimize', verifyToken, async (req, res) => {
  try {
    const { driverId, deliveryIds, startLocation } = req.body;

    // Get driver
    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Get deliveries
    const deliveries = await Delivery.find({
      _id: { $in: deliveryIds },
      status: { $in: ['pending', 'assigned'] }
    });

    if (deliveries.length === 0) {
      return res.status(400).json({ message: 'No valid deliveries found' });
    }

    // Prepare destinations for optimization (only pickups, no delivery locations)
    const destinations = deliveries.map(delivery => ({
      id: delivery._id,
      coordinates: delivery.pickupLocation.coordinates.coordinates,
      address: delivery.pickupLocation.address
    }));

    // Get optimized route
    const optimizedRoute = await getOptimizedRoute(
      startLocation || driver.currentLocation,
      destinations
    );

    console.log('Optimized route waypoint_order:', optimizedRoute.waypoint_order);
    console.log('Number of deliveries:', deliveries.length);
    console.log('Number of destinations:', destinations.length);

    // Create route object - map waypoint order indices to actual deliveries
    const route = new Route({
      driver: driverId,
      deliveries: optimizedRoute.waypoint_order.map((index, sequence) => {
        // Validate index is within bounds
        console.log(`Processing waypoint index ${index}, delivery count: ${deliveries.length}`);
        if (index < 0 || index >= deliveries.length) {
          console.error(`Invalid waypoint order index: ${index}, max should be ${deliveries.length - 1}`);
          throw new Error(`Invalid waypoint order index: ${index}`);
        }
        return {
          delivery: deliveries[index]._id,
          sequence: sequence + 1,
          estimatedArrival: new Date(Date.now() + (sequence * 30 * 60000)) // 30 min per stop
        };
      }),
      startLocation: startLocation || driver.currentLocation,
      endLocation: driver.currentLocation, // Return to start
      totalDistance: optimizedRoute.distance,
      totalDuration: optimizedRoute.duration,
      optimizationScore: calculateOptimizationScore(optimizedRoute, deliveries)
    });

    await route.save();

    res.json({
      message: 'Route optimized successfully',
      route: await Route.findById(route._id).populate('deliveries.delivery'),
      optimization: {
        totalDistance: optimizedRoute.distance,
        totalDuration: optimizedRoute.duration,
        score: route.optimizationScore
      }
    });
  } catch (error) {
    console.error('Optimization error:', error);
    res.status(500).json({ message: 'Server error during optimization' });
  }
});

// Calculate optimization score
const calculateOptimizationScore = (route, deliveries) => {
  const baseScore = 100;
  const distancePenalty = route.distance * 0.1;
  const timePenalty = route.duration * 0.05;
  const deliveryCountBonus = deliveries.length * 5;
  
  return Math.max(0, baseScore - distancePenalty - timePenalty + deliveryCountBonus);
};

// Geocode address
router.post('/geocode', verifyToken, async (req, res) => {
  try {
    const { address } = req.body;
    
    if (!address) {
      return res.status(400).json({ message: 'Address is required' });
    }

    const geocoded = await geocodeAddress(address);
    res.json(geocoded);
  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(500).json({ message: 'Geocoding failed' });
  }
});

// Find nearest drivers for delivery
router.post('/find-drivers', verifyToken, async (req, res) => {
  try {
    const { pickupLocation, deliveryLocation, maxDistance = 10 } = req.body;

    // Find available drivers within maxDistance
    const drivers = await Driver.find({
      currentLocation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: pickupLocation.coordinates
          },
          $maxDistance: maxDistance * 1000 // Convert km to meters
        }
      },
      isAvailable: true,
      isOnline: true
    }).populate('user', 'name phone');

    // Calculate scores for each driver
    const driversWithScores = drivers.map(driver => {
      const distanceToPickup = calculateDistance(
        driver.currentLocation.coordinates[1],
        driver.currentLocation.coordinates[0],
        pickupLocation.coordinates[1],
        pickupLocation.coordinates[0]
      );

      const totalDistance = distanceToPickup + calculateDistance(
        pickupLocation.coordinates[1],
        pickupLocation.coordinates[0],
        deliveryLocation.coordinates[1],
        deliveryLocation.coordinates[0]
      );

      const score = calculateDriverScore(driver, distanceToPickup, totalDistance);

      return {
        driver,
        distanceToPickup,
        totalDistance,
        score
      };
    });

    // Sort by score (highest first)
    driversWithScores.sort((a, b) => b.score - a.score);

    res.json({
      drivers: driversWithScores,
      total: driversWithScores.length
    });
  } catch (error) {
    console.error('Find drivers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Calculate driver score
const calculateDriverScore = (driver, distanceToPickup, totalDistance) => {
  const baseScore = 100;
  const distancePenalty = distanceToPickup * 2;
  const ratingBonus = driver.rating * 10;
  const experienceBonus = Math.min(driver.totalDeliveries * 0.1, 20);
  
  return Math.max(0, baseScore - distancePenalty + ratingBonus + experienceBonus);
};

// Get route suggestions
router.get('/suggestions', verifyToken, async (req, res) => {
  try {
    const { driverId, limit = 5 } = req.query;

    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Find nearby pending deliveries
    const nearbyDeliveries = await Delivery.find({
      'pickupLocation.coordinates': {
        $near: {
          $geometry: driver.currentLocation,
          $maxDistance: 5000 // 5km radius
        }
      },
      status: 'pending'
    }).limit(parseInt(limit));

    // Calculate scores for each delivery
    const suggestions = nearbyDeliveries.map(delivery => {
      const distance = calculateDistance(
        driver.currentLocation.coordinates[1],
        driver.currentLocation.coordinates[0],
        delivery.pickupLocation.coordinates.coordinates[1],
        delivery.pickupLocation.coordinates.coordinates[0]
      );

      const score = calculateDeliveryScore(delivery, distance);

      return {
        delivery,
        distance,
        score
      };
    });

    // Sort by score
    suggestions.sort((a, b) => b.score - a.score);

    res.json(suggestions);
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Calculate delivery score
const calculateDeliveryScore = (delivery, distance) => {
  const baseScore = 100;
  const distancePenalty = distance * 3;
  const priorityBonus = {
    'urgent': 50,
    'high': 30,
    'normal': 10,
    'low': 0
  }[delivery.priority] || 0;
  
  const timeBonus = delivery.scheduledPickup > new Date() ? 20 : 0;
  
  return Math.max(0, baseScore - distancePenalty + priorityBonus + timeBonus);
};

module.exports = router;
