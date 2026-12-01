const mongoose = require('mongoose');

// Connect to MongoDB Atlas using the MONGO_URI environment variable
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.error('MongoDB connection error: Please set a valid MONGO_URI in backend/.env');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log('MongoDB connected: ' + conn.connection.host);
    return true;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return false;
  }
}

module.exports = connectDB;
