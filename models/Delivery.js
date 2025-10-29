const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  customer: {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    }
  },
  pickupLocation: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },
    instructions: String
  },
  deliveryLocation: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },
    instructions: String
  },
  package: {
    weight: {
      type: Number,
      required: true,
      min: 0
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    description: String,
    value: Number
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'failed', 'cancelled'],
    default: 'pending'
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
  },
  scheduledPickup: {
    type: Date,
    required: true
  },
  scheduledDelivery: {
    type: Date,
    required: true
  },
  actualPickup: Date,
  actualDelivery: Date,
  estimatedDistance: Number, // in kilometers
  estimatedDuration: Number, // in minutes
  actualDistance: Number,
  actualDuration: Number,
  deliveryFee: {
    type: Number,
    required: true,
    min: 0
  },
  notes: String,
  trackingHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: [Number]
    },
    notes: String
  }]
}, {
  timestamps: true
});

// Create 2dsphere indexes for geospatial queries
deliverySchema.index({ 'pickupLocation.coordinates': '2dsphere' });
deliverySchema.index({ 'deliveryLocation.coordinates': '2dsphere' });

module.exports = mongoose.model('Delivery', deliverySchema);

