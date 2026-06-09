import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { seedRooms } from './utils/seed.js';

dotenv.config();

const mongoURI = process.env.MONGO_URL;
const PORT = process.env.PORT || 3000;

const connectDB = async () => {
  try {
    await mongoose.connect(mongoURI);
    await seedRooms();
    console.log('✅ Successfully connected to MongoDB via Mongoose!');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1); 
  }
};

// connectDB();

// console.log(`Server configuration loaded. Port: ${PORT}`);

export { connectDB, PORT };