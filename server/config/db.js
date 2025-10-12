// server/config/db.js

import mongoose from 'mongoose';
// This line imports dotenv/config which loads variables from .env into process.env
import 'dotenv/config'; 

const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB using the URI from the .env file
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, 
      tls: true,
  
    });

    // Success message
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Failure message and exit the process
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1); 
  }
};

// Export the function so it can be called from index.js
export default connectDB;