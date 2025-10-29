# Smart Delivery Optimizer - API Documentation

This document provides comprehensive API documentation for the Smart Delivery Optimizer backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication

All API endpoints (except auth endpoints) require authentication via JWT token.

### Headers
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

## 📋 API Endpoints

### Authentication

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "dispatcher"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "dispatcher"
  }
}
```

#### Login User
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "dispatcher"
  }
}
```

#### Get Current User
```http
GET /auth/me
```

**Response:**
```json
{
  "id": "60f7b3b3b3b3b3b3b3b3b3b3",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "dispatcher",
  "phone": "+1234567890",
  "isActive": true,
  "lastLogin": "2024-01-01T12:00:00.000Z"
}
```

### Deliveries

#### Get All Deliveries
```http
GET /deliveries?status=pending&page=1&limit=10
```

**Query Parameters:**
- `status` (optional): Filter by delivery status
- `driver` (optional): Filter by assigned driver ID
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "deliveries": [
    {
      "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "orderNumber": "ORD-1640995200000-abc123",
      "customer": {
        "name": "Jane Smith",
        "phone": "+1234567890",
        "email": "jane@example.com"
      },
      "pickupLocation": {
        "address": "123 Main St, New York, NY",
        "coordinates": {
          "type": "Point",
          "coordinates": [-74.0060, 40.7128]
        }
      },
      "deliveryLocation": {
        "address": "456 Oak Ave, Brooklyn, NY",
        "coordinates": {
          "type": "Point",
          "coordinates": [-73.9442, 40.6782]
        }
      },
      "package": {
        "weight": 2.5,
        "dimensions": {
          "length": 30,
          "width": 20,
          "height": 15
        },
        "description": "Electronics"
      },
      "priority": "normal",
      "status": "pending",
      "scheduledPickup": "2024-01-01T09:00:00.000Z",
      "scheduledDelivery": "2024-01-01T17:00:00.000Z",
      "deliveryFee": 15.99,
      "createdAt": "2024-01-01T08:00:00.000Z"
    }
  ],
  "totalPages": 5,
  "currentPage": 1,
  "total": 50
}
```

#### Get Single Delivery
```http
GET /deliveries/:id
```

**Response:**
```json
{
  "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
  "orderNumber": "ORD-1640995200000-abc123",
  "customer": {
    "name": "Jane Smith",
    "phone": "+1234567890",
    "email": "jane@example.com"
  },
  "pickupLocation": {
    "address": "123 Main St, New York, NY",
    "coordinates": {
      "type": "Point",
      "coordinates": [-74.0060, 40.7128]
    },
    "instructions": "Ring doorbell twice"
  },
  "deliveryLocation": {
    "address": "456 Oak Ave, Brooklyn, NY",
    "coordinates": {
      "type": "Point",
      "coordinates": [-73.9442, 40.6782]
    },
    "instructions": "Leave at front door"
  },
  "package": {
    "weight": 2.5,
    "dimensions": {
      "length": 30,
      "width": 20,
      "height": 15
    },
    "description": "Electronics",
    "value": 299.99
  },
  "priority": "normal",
  "status": "pending",
  "assignedDriver": null,
  "scheduledPickup": "2024-01-01T09:00:00.000Z",
  "scheduledDelivery": "2024-01-01T17:00:00.000Z",
  "deliveryFee": 15.99,
  "notes": "Handle with care",
  "trackingHistory": [],
  "createdAt": "2024-01-01T08:00:00.000Z",
  "updatedAt": "2024-01-01T08:00:00.000Z"
}
```

#### Create Delivery
```http
POST /deliveries
```

**Request Body:**
```json
{
  "customer": {
    "name": "Jane Smith",
    "phone": "+1234567890",
    "email": "jane@example.com"
  },
  "pickupLocation": {
    "address": "123 Main St, New York, NY",
    "coordinates": {
      "type": "Point",
      "coordinates": [-74.0060, 40.7128]
    },
    "instructions": "Ring doorbell twice"
  },
  "deliveryLocation": {
    "address": "456 Oak Ave, Brooklyn, NY",
    "coordinates": {
      "type": "Point",
      "coordinates": [-73.9442, 40.6782]
    },
    "instructions": "Leave at front door"
  },
  "package": {
    "weight": 2.5,
    "dimensions": {
      "length": 30,
      "width": 20,
      "height": 15
    },
    "description": "Electronics",
    "value": 299.99
  },
  "priority": "normal",
  "scheduledPickup": "2024-01-01T09:00:00.000Z",
  "scheduledDelivery": "2024-01-01T17:00:00.000Z",
  "deliveryFee": 15.99,
  "notes": "Handle with care"
}
```

**Response:**
```json
{
  "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
  "orderNumber": "ORD-1640995200000-abc123",
  "status": "pending",
  "createdAt": "2024-01-01T08:00:00.000Z"
}
```

#### Update Delivery
```http
PUT /deliveries/:id
```

**Request Body:**
```json
{
  "priority": "high",
  "notes": "Updated instructions"
}
```

#### Update Delivery Status
```http
PATCH /deliveries/:id/status
```

**Request Body:**
```json
{
  "status": "picked_up",
  "location": {
    "longitude": -74.0060,
    "latitude": 40.7128
  },
  "notes": "Package picked up successfully"
}
```

#### Assign Delivery to Driver
```http
POST /deliveries/:id/assign
```

**Request Body:**
```json
{
  "driverId": "60f7b3b3b3b3b3b3b3b3b3b4"
}
```

#### Get Nearby Deliveries
```http
GET /deliveries/near/:lng/:lat/:radius
```

**Parameters:**
- `lng`: Longitude
- `lat`: Latitude
- `radius`: Radius in kilometers

### Drivers

#### Get All Drivers
```http
GET /drivers?available=true&online=true&page=1&limit=10
```

**Query Parameters:**
- `available` (optional): Filter by availability
- `online` (optional): Filter by online status
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response:**
```json
{
  "drivers": [
    {
      "_id": "60f7b3b3b3b3b3b3b3b3b3b4",
      "user": {
        "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
        "name": "John Driver",
        "email": "john@example.com",
        "phone": "+1234567890"
      },
      "licenseNumber": "DL123456789",
      "vehicleType": "car",
      "vehicleCapacity": 5,
      "currentLocation": {
        "type": "Point",
        "coordinates": [-74.0060, 40.7128]
      },
      "isAvailable": true,
      "isOnline": true,
      "rating": 4.5,
      "totalDeliveries": 150,
      "workingHours": {
        "start": "09:00",
        "end": "17:00"
      }
    }
  ],
  "totalPages": 2,
  "currentPage": 1,
  "total": 15
}
```

#### Get Single Driver
```http
GET /drivers/:id
```

#### Create Driver
```http
POST /drivers
```

**Request Body:**
```json
{
  "user": "60f7b3b3b3b3b3b3b3b3b3b3",
  "licenseNumber": "DL123456789",
  "vehicleType": "car",
  "vehicleCapacity": 5,
  "currentLocation": {
    "type": "Point",
    "coordinates": [-74.0060, 40.7128]
  },
  "workingHours": {
    "start": "09:00",
    "end": "17:00"
  }
}
```

#### Update Driver Location
```http
PATCH /drivers/:id/location
```

**Request Body:**
```json
{
  "longitude": -74.0060,
  "latitude": 40.7128
}
```

#### Update Driver Availability
```http
PATCH /drivers/:id/availability
```

**Request Body:**
```json
{
  "isAvailable": false,
  "isOnline": true
}
```

#### Get Nearby Drivers
```http
GET /drivers/near/:lng/:lat/:radius
```

#### Get Driver Statistics
```http
GET /drivers/:id/stats
```

**Response:**
```json
{
  "totalDeliveries": 150,
  "completedDeliveries": 145,
  "successRate": 96.67,
  "rating": 4.5,
  "isOnline": true,
  "isAvailable": false
}
```

### Route Optimization

#### Optimize Route
```http
POST /optimization/optimize
```

**Request Body:**
```json
{
  "driverId": "60f7b3b3b3b3b3b3b3b3b3b4",
  "deliveryIds": [
    "60f7b3b3b3b3b3b3b3b3b3b5",
    "60f7b3b3b3b3b3b3b3b3b3b6"
  ],
  "startLocation": {
    "type": "Point",
    "coordinates": [-74.0060, 40.7128]
  }
}
```

**Response:**
```json
{
  "message": "Route optimized successfully",
  "route": {
    "_id": "60f7b3b3b3b3b3b3b3b3b3b7",
    "driver": "60f7b3b3b3b3b3b3b3b3b3b4",
    "deliveries": [
      {
        "delivery": "60f7b3b3b3b3b3b3b3b3b3b5",
        "sequence": 1,
        "estimatedArrival": "2024-01-01T10:00:00.000Z"
      },
      {
        "delivery": "60f7b3b3b3b3b3b3b3b3b3b6",
        "sequence": 2,
        "estimatedArrival": "2024-01-01T11:30:00.000Z"
      }
    ],
    "totalDistance": 15.5,
    "totalDuration": 45,
    "optimizationScore": 85.2
  },
  "optimization": {
    "totalDistance": 15.5,
    "totalDuration": 45,
    "score": 85.2
  }
}
```

#### Geocode Address
```http
POST /optimization/geocode
```

**Request Body:**
```json
{
  "address": "123 Main St, New York, NY 10001"
}
```

**Response:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "formatted_address": "123 Main St, New York, NY 10001, USA"
}
```

#### Find Drivers for Delivery
```http
POST /optimization/find-drivers
```

**Request Body:**
```json
{
  "pickupLocation": {
    "coordinates": [-74.0060, 40.7128]
  },
  "deliveryLocation": {
    "coordinates": [-73.9442, 40.6782]
  },
  "maxDistance": 10
}
```

**Response:**
```json
{
  "drivers": [
    {
      "driver": {
        "_id": "60f7b3b3b3b3b3b3b3b3b3b4",
        "user": {
          "name": "John Driver",
          "phone": "+1234567890"
        }
      },
      "distanceToPickup": 2.5,
      "totalDistance": 8.3,
      "score": 92.5
    }
  ],
  "total": 1
}
```

#### Get Delivery Suggestions
```http
GET /optimization/suggestions?driverId=60f7b3b3b3b3b3b3b3b3b3b4&limit=5
```

### Routes

#### Get All Routes
```http
GET /routes?driver=60f7b3b3b3b3b3b3b3b3b3b4&status=active&page=1&limit=10
```

#### Get Single Route
```http
GET /routes/:id
```

#### Create Route
```http
POST /routes
```

#### Start Route
```http
PATCH /routes/:id/start
```

#### Complete Route
```http
PATCH /routes/:id/complete
```

#### Update Delivery Status in Route
```http
PATCH /routes/:id/delivery/:deliveryId/status
```

**Request Body:**
```json
{
  "status": "completed",
  "location": {
    "longitude": -73.9442,
    "latitude": 40.6782
  },
  "notes": "Delivery completed successfully"
}
```

#### Get Route Statistics
```http
GET /routes/:id/stats
```

#### Get Active Routes for Driver
```http
GET /routes/driver/:driverId/active
```

## 📊 Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Internal Server Error |

## 🔒 Error Responses

### Validation Error
```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Authentication Error
```json
{
  "message": "Invalid credentials"
}
```

### Not Found Error
```json
{
  "message": "Delivery not found"
}
```

### Server Error
```json
{
  "message": "Something went wrong!"
}
```

## 📝 Rate Limiting

The API implements rate limiting to prevent abuse:
- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Headers**: Rate limit info included in response headers

## 🔄 WebSocket Events

### Connection
```javascript
const socket = io('http://localhost:5000');
```

### Events

#### Driver Location Update
```javascript
socket.on('driver_location_update', (data) => {
  console.log('Driver location:', data);
  // data: { driverId, location: { latitude, longitude }, timestamp }
});
```

#### Delivery Status Update
```javascript
socket.on('delivery_status_update', (data) => {
  console.log('Delivery status:', data);
  // data: { deliveryId, status, location?, timestamp }
});
```

#### Route Update
```javascript
socket.on('route_update', (data) => {
  console.log('Route update:', data);
  // data: { routeId, status, driverId, timestamp }
});
```

#### New Delivery
```javascript
socket.on('new_delivery', (data) => {
  console.log('New delivery:', data);
  // data: { delivery, timestamp }
});
```

#### Driver Availability Update
```javascript
socket.on('driver_availability_update', (data) => {
  console.log('Driver availability:', data);
  // data: { driverId, isAvailable, isOnline, timestamp }
});
```

### Emit Events

#### Driver Location Update
```javascript
socket.emit('driver_location_update', {
  driverId: '60f7b3b3b3b3b3b3b3b3b3b4',
  location: { latitude: 40.7128, longitude: -74.0060 },
  timestamp: new Date().toISOString()
});
```

#### Join Driver Room
```javascript
socket.emit('join_driver_room', '60f7b3b3b3b3b3b3b3b3b3b4');
```

## 🧪 Testing

### Using cURL

#### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "+1234567890",
    "role": "dispatcher"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Get Deliveries
```bash
curl -X GET http://localhost:5000/api/deliveries \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman

1. Import the collection from `postman_collection.json`
2. Set the base URL to `http://localhost:5000/api`
3. Set the Authorization header with your JWT token
4. Run the requests

## 📱 Mobile Integration

### React Native Example
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Get deliveries
const getDeliveries = async () => {
  try {
    const response = await api.get('/deliveries');
    return response.data;
  } catch (error) {
    console.error('Error fetching deliveries:', error);
  }
};
```

### Flutter Example
```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class ApiService {
  static const String baseUrl = 'http://localhost:5000/api';
  String? token;

  Future<Map<String, dynamic>> getDeliveries() async {
    final response = await http.get(
      Uri.parse('$baseUrl/deliveries'),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load deliveries');
    }
  }
}
```

## 🔧 Configuration

### Environment Variables
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `GOOGLE_MAPS_API_KEY`: Google Maps API key
- `PORT`: Server port (default: 5000)
- `CLIENT_URL`: Frontend URL for CORS

### CORS Configuration
```javascript
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:4200',
  credentials: true
}));
```

### Rate Limiting Configuration
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
```

---

For more information, see the [README.md](README.md) and [SETUP_GUIDE.md](SETUP_GUIDE.md) files.

