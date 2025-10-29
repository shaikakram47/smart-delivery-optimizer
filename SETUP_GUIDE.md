# Smart Delivery Optimizer - Setup Guide

This guide will walk you through setting up the Smart Delivery Optimizer application step by step.

## 📋 Prerequisites Checklist

Before you begin, ensure you have the following installed:

- [ ] **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- [ ] **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- [ ] **Angular CLI** (v16 or higher) - Install with `npm install -g @angular/cli`
- [ ] **Git** - [Download here](https://git-scm.com/)
- [ ] **Code Editor** (VS Code recommended) - [Download here](https://code.visualstudio.com/)

## 🚀 Quick Start (5 minutes)

### Step 1: Clone and Install
```bash
# Clone the repository
git clone <your-repository-url>
cd smart-delivery-optimizer

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### Step 2: Environment Setup
```bash
# Copy the environment template
cp env.example .env

# Edit the .env file with your settings
# At minimum, you need to set:
# - MONGODB_URI
# - JWT_SECRET
# - GOOGLE_MAPS_API_KEY (optional for basic functionality)
```

### Step 3: Start the Application
```bash
# Start MongoDB (if not running as a service)
# Windows: net start MongoDB
# macOS/Linux: sudo systemctl start mongod

# Start the backend server
npm run dev

# In a new terminal, start the frontend
cd client
npm start
```

### Step 4: Access the Application
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🔧 Detailed Setup

### 1. Database Setup

#### Option A: Local MongoDB
```bash
# Install MongoDB locally
# Windows: Download from MongoDB website
# macOS: brew install mongodb-community
# Ubuntu: sudo apt-get install mongodb

# Start MongoDB service
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Ubuntu: sudo systemctl start mongod

# Verify MongoDB is running
mongosh --eval "db.runCommand('ping')"
```

#### Option B: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Update `MONGODB_URI` in your `.env` file

### 2. Google Maps API Setup

#### Get API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the following APIs:
   - Maps JavaScript API
   - Geocoding API
   - Directions API
   - Distance Matrix API
4. Create credentials (API Key)
5. Restrict the API key (recommended for production)

#### Configure API Key
```env
# Add to your .env file
GOOGLE_MAPS_API_KEY=your-api-key-here
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/delivery-optimizer

# Server Configuration
PORT=5000
CLIENT_URL=http://localhost:4200

# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Google Maps API
GOOGLE_MAPS_API_KEY=your-google-maps-api-key-here

# Optional: OpenStreetMap (free alternative)
OSM_API_URL=https://nominatim.openstreetmap.org

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. First User Setup

#### Create Admin User
```bash
# Start the application first
npm run dev

# Then create an admin user via API
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "phone": "+1234567890",
    "role": "admin"
  }'
```

#### Or Use the Registration Form
1. Go to http://localhost:4200
2. Click "Sign up here"
3. Fill in the registration form
4. Select "Admin" role

## 🧪 Testing the Setup

### 1. Backend API Test
```bash
# Test API health
curl http://localhost:5000/api/health

# Expected response:
# {"status":"OK","timestamp":"2024-01-01T00:00:00.000Z"}
```

### 2. Frontend Test
1. Open http://localhost:4200
2. You should see the login page
3. Try registering a new user
4. Login with your credentials

### 3. Database Test
```bash
# Connect to MongoDB
mongosh

# Switch to your database
use delivery-optimizer

# Check collections
show collections

# View users
db.users.find()
```

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Make sure MongoDB is running
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

#### 2. Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution**: Change the port in `.env` file
```env
PORT=5001
```

#### 3. Angular CLI Not Found
```
'ng' is not recognized as an internal or external command
```
**Solution**: Install Angular CLI globally
```bash
npm install -g @angular/cli
```

#### 4. Google Maps API Error
```
Google Maps JavaScript API error: RefererNotAllowedMapError
```
**Solution**: 
1. Check your API key restrictions
2. Add `localhost:4200` to allowed referrers
3. Or remove restrictions for development

#### 5. CORS Error
```
Access to fetch at 'http://localhost:5000' from origin 'http://localhost:4200' has been blocked by CORS policy
```
**Solution**: Check your `.env` file has the correct `CLIENT_URL`

### Debug Mode

#### Backend Debug
```bash
# Run with debug logging
DEBUG=* npm run dev

# Or with specific debug namespace
DEBUG=app:* npm run dev
```

#### Frontend Debug
```bash
cd client
# Run with verbose logging
ng serve --verbose
```

## 📱 Mobile Development

### React Native Setup
```bash
# Install React Native CLI
npm install -g react-native-cli

# Create mobile app
react-native init DeliveryOptimizerMobile

# Install required packages
cd DeliveryOptimizerMobile
npm install axios socket.io-client
```

### Flutter Setup
```bash
# Install Flutter
# Follow instructions at https://flutter.dev/docs/get-started/install

# Create Flutter app
flutter create delivery_optimizer_mobile

# Add dependencies to pubspec.yaml
dependencies:
  http: ^0.13.5
  socket_io_client: ^2.0.3+1
```

## 🚀 Production Deployment

### Heroku Deployment
```bash
# Install Heroku CLI
# Follow instructions at https://devcenter.heroku.com/articles/heroku-cli

# Login to Heroku
heroku login

# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set MONGODB_URI=your-mongodb-uri
heroku config:set JWT_SECRET=your-jwt-secret
heroku config:set GOOGLE_MAPS_API_KEY=your-api-key

# Deploy
git push heroku main
```

### Docker Deployment
```bash
# Build Docker image
docker build -t smart-delivery-optimizer .

# Run container
docker run -p 5000:5000 -e MONGODB_URI=your-uri smart-delivery-optimizer
```

## 📊 Performance Optimization

### Database Optimization
```javascript
// Add indexes for better performance
db.deliveries.createIndex({ "pickupLocation.coordinates": "2dsphere" })
db.deliveries.createIndex({ "deliveryLocation.coordinates": "2dsphere" })
db.drivers.createIndex({ "currentLocation": "2dsphere" })
db.deliveries.createIndex({ "status": 1 })
db.deliveries.createIndex({ "assignedDriver": 1 })
```

### Frontend Optimization
```bash
# Build for production
cd client
ng build --prod

# Analyze bundle size
ng build --stats-json
npx webpack-bundle-analyzer dist/stats.json
```

## 🔒 Security Checklist

- [ ] Change default JWT secret
- [ ] Use HTTPS in production
- [ ] Set up proper CORS origins
- [ ] Enable MongoDB authentication
- [ ] Use environment variables for secrets
- [ ] Set up rate limiting
- [ ] Enable Helmet.js security headers
- [ ] Validate all inputs
- [ ] Use prepared statements for database queries

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Search existing GitHub issues
3. Create a new issue with:
   - Your operating system
   - Node.js version
   - MongoDB version
   - Error messages
   - Steps to reproduce

## 🎉 Next Steps

Once your setup is complete:

1. **Explore the Dashboard**: Get familiar with the interface
2. **Create Test Data**: Add some sample deliveries and drivers
3. **Test Route Optimization**: Try optimizing some delivery routes
4. **Set Up Real-time Tracking**: Test the live tracking features
5. **Customize**: Modify the application to fit your needs

Happy coding! 🚀

