import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.warn(`⚠️  MongoDB not available. Server running without database.`);
    console.warn(`⚠️  Update MONGO_URI in .env and restart to enable database.`);
    // Don't exit - allow server to run without MongoDB
    return null;
  }
};

export default connectDB;
