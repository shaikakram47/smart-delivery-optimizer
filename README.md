# Smart Delivery Optimizer

A comprehensive MEAN stack application for optimizing delivery routes using geolocation APIs. This system provides real-time tracking, route optimization, driver management, and delivery coordination.

## 🚀 Features

### Core Functionality
- **Route Optimization**: AI-powered route planning using Google Maps API
- **Real-time Tracking**: Live driver and delivery tracking with WebSocket support
- **Driver Management**: Complete driver profile and availability management
- **Delivery Management**: End-to-end delivery lifecycle management
- **Geolocation Integration**: Google Maps and OpenStreetMap support
- **User Authentication**: Role-based access control (Admin, Dispatcher, Driver)

### Key Capabilities
- **Smart Route Planning**: Optimize delivery routes based on distance, time, and driver availability
- **Live Tracking**: Real-time location updates and delivery status tracking
- **Driver Assignment**: Automatic driver assignment based on proximity and availability
- **Geocoding**: Convert addresses to coordinates and vice versa
- **Analytics Dashboard**: Comprehensive overview of delivery operations
- **Mobile Responsive**: Works on desktop, tablet, and mobile devices

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Google Maps API** - Geocoding and route optimization

### Frontend
- **Angular 16** - Frontend framework
- **TypeScript** - Programming language
- **Bootstrap 5** - UI framework
- **Leaflet** - Interactive maps
- **Font Awesome** - Icons
- **RxJS** - Reactive programming

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **Angular CLI** (v16 or higher)
- **Git**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd smart-delivery-optimizer
```

### 2. Install Backend Dependencies
```bash
npm install
```

### 3. Install Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### 4. Environment Configuration
Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/delivery-optimizer

# Server
PORT=5000
CLIENT_URL=http://localhost:4200

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Google Maps API
GOOGLE_MAPS_API_KEY=your-google-maps-api-key-here

# OpenStreetMap (Alternative)
OSM_API_URL=https://nominatim.openstreetmap.org

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 5. Google Maps API Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Geocoding API
   - Directions API
   - Distance Matrix API
4. Create credentials (API Key)
5. Add the API key to your `.env` file

### 6. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows
net start MongoDB

# On macOS/Linux
sudo systemctl start mongod
```

### 7. Run the Application

#### Development Mode
```bash
# Start backend server
npm run dev

# In a new terminal, start frontend
cd client
npm start
```

#### Production Mode
```bash
# Build frontend
cd client
npm run build
cd ..

# Start production server
npm start
```

The application will be available at:
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:5000

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Delivery Endpoints
- `GET /api/deliveries` - Get all deliveries
- `GET /api/deliveries/:id` - Get single delivery
- `POST /api/deliveries` - Create new delivery
- `PUT /api/deliveries/:id` - Update delivery
- `PATCH /api/deliveries/:id/status` - Update delivery status
- `POST /api/deliveries/:id/assign` - Assign delivery to driver

### Driver Endpoints
- `GET /api/drivers` - Get all drivers
- `GET /api/drivers/:id` - Get single driver
- `POST /api/drivers` - Create new driver
- `PUT /api/drivers/:id` - Update driver
- `PATCH /api/drivers/:id/location` - Update driver location
- `PATCH /api/drivers/:id/availability` - Update driver availability

### Route Optimization Endpoints
- `POST /api/optimization/optimize` - Optimize delivery route
- `POST /api/optimization/geocode` - Geocode address
- `POST /api/optimization/find-drivers` - Find nearby drivers
- `GET /api/optimization/suggestions` - Get delivery suggestions

## 🗄 Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (admin|dispatcher|driver),
  phone: String,
  isActive: Boolean,
  lastLogin: Date
}
```

### Driver Model
```javascript
{
  user: ObjectId (ref: User),
  licenseNumber: String (unique),
  vehicleType: String (bike|car|van|truck),
  vehicleCapacity: Number,
  currentLocation: {
    type: "Point",
    coordinates: [Number, Number]
  },
  isAvailable: Boolean,
  isOnline: Boolean,
  rating: Number,
  totalDeliveries: Number
}
```

### Delivery Model
```javascript
{
  orderNumber: String (unique),
  customer: {
    name: String,
    phone: String,
    email: String
  },
  pickupLocation: {
    address: String,
    coordinates: {
      type: "Point",
      coordinates: [Number, Number]
    }
  },
  deliveryLocation: {
    address: String,
    coordinates: {
      type: "Point",
      coordinates: [Number, Number]
    }
  },
  package: {
    weight: Number,
    dimensions: Object,
    description: String,
    value: Number
  },
  priority: String (low|normal|high|urgent),
  status: String (pending|assigned|picked_up|in_transit|delivered|failed|cancelled),
  assignedDriver: ObjectId (ref: Driver),
  scheduledPickup: Date,
  scheduledDelivery: Date,
  deliveryFee: Number
}
```

## 🔧 Configuration

### Google Maps Integration
The application uses Google Maps API for:
- **Geocoding**: Convert addresses to coordinates
- **Route Optimization**: Calculate optimal delivery routes
- **Distance Calculation**: Calculate distances between points
- **Real-time Traffic**: Consider traffic conditions

### Alternative Mapping
For development or if you prefer open-source solutions:
- **OpenStreetMap**: Free alternative with Leaflet.js
- **Mapbox**: Commercial alternative with better performance

## 🚀 Deployment

### Heroku Deployment
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Connect your GitHub repository
4. Enable automatic deployments

### Docker Deployment
```dockerfile
# Dockerfile example
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN cd client && npm install && npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/delivery-optimizer
GOOGLE_MAPS_API_KEY=your-production-api-key
JWT_SECRET=your-production-jwt-secret
```

## 🧪 Testing

### Backend Testing
```bash
# Run backend tests
npm test

# Run with coverage
npm run test:coverage
```

### Frontend Testing
```bash
cd client
# Run unit tests
npm test

# Run e2e tests
npm run e2e
```

## 📱 Mobile App Integration

The API is designed to support mobile applications:
- **RESTful API**: Standard HTTP endpoints
- **WebSocket Support**: Real-time updates
- **JWT Authentication**: Secure token-based auth
- **CORS Enabled**: Cross-origin requests supported

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Rate Limiting**: Prevent API abuse
- **CORS Protection**: Configured for specific origins
- **Input Validation**: Request validation and sanitization
- **Helmet.js**: Security headers

## 📊 Performance Optimization

- **Database Indexing**: Geospatial indexes for location queries
- **Caching**: Redis for frequently accessed data
- **Compression**: Gzip compression for API responses
- **CDN**: Static assets served from CDN
- **Lazy Loading**: Angular lazy loading for better performance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation wiki

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Added real-time tracking
- **v1.2.0** - Enhanced route optimization
- **v1.3.0** - Mobile app integration

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Machine learning optimization
- [ ] Multi-language support
- [ ] Advanced reporting features
- [ ] Integration with external logistics APIs

---

**Built with ❤️ using the MEAN stack**

"# smart-delivery-optimizer" 
"# smart-delivery-optimizer" 
