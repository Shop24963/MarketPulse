import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/marketpulse');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Create indexes for time-series collections
    await createIndexes();
    
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const createIndexes = async () => {
  const { User } = await import('../models/User.js');
  const { UserPortfolio } = await import('../models/UserPortfolio.js');
  const { MarketNews } = await import('../models/MarketNews.js');
  const { CorporateAction } = await import('../models/CorporateAction.js');
  const { PriceHistory } = await import('../models/PriceHistory.js');
  const { Alert } = await import('../models/Alert.js');
  
  // User indexes
  await User.collection.createIndex({ email: 1 }, { unique: true });
  await User.collection.createIndex({ googleId: 1 }, { sparse: true });
  
  // Portfolio indexes
  await UserPortfolio.collection.createIndex({ userId: 1 });
  await UserPortfolio.collection.createIndex({ userId: 1, ticker: 1 }, { unique: true });
  
  // News indexes (time-series optimized)
  await MarketNews.collection.createIndex({ ticker: 1, timestamp: -1 });
  await MarketNews.collection.createIndex({ sentimentScore: -1 });
  await MarketNews.collection.createIndex({ themes: 1 });
  
  // Corporate Actions indexes
  await CorporateAction.collection.createIndex({ ticker: 1, actionDate: -1 });
  await CorporateAction.collection.createIndex({ actionType: 1 });
  await CorporateAction.collection.createIndex({ isInsider: 1, timestamp: -1 });
  
  // Price History indexes (time-series)
  await PriceHistory.collection.createIndex({ ticker: 1, timestamp: -1 });
  
  // Alerts indexes
  await Alert.collection.createIndex({ userId: 1, isActive: 1 });
  
  console.log('Database indexes created successfully');
};

export default connectDB;
