import mongoose from 'mongoose';

// Time-series collection for market news with sentiment analysis
const newsSchema = new mongoose.Schema({
  // Core identification
  title: { type: String, required: true },
  summary: String,
  content: String,
  sourceUrl: String,
  
  // Ticker and sector association
  ticker: { type: String, required: true, index: true },
  companyName: String,
  sector: String,
  relatedTickers: [String],
  
  // Sentiment scoring (0-100)
  sentimentScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
    index: true,
  },
  sentimentLabel: {
    type: String,
    enum: ['very-negative', 'negative', 'neutral', 'positive', 'very-positive'],
    default: 'neutral',
  },
  
  // Source categorization
  sourceType: {
    type: String,
    enum: ['news', 'social', 'filing', 'analyst', 'press-release'],
    required: true,
  },
  sourceName: String,
  author: String,
  
  // Thematic tagging for "Multibagger Scout"
  themes: [{
    type: String,
    index: true,
  }], // e.g., "Green Hydrogen", "Semiconductor Mission", "EV", "AI"
  
  // AI processing (Gemini)
  aiSummary: {
    outlook: [String],
    risks: [String],
    capex: [String],
    keyPoints: [String],
  },
  
  // Social sentiment metrics
  socialMetrics: {
    mentions: Number,
    retweets: Number,
    likes: Number,
    comments: Number,
    hypeScore: { type: Number, min: 0, max: 100 },
  },
  
  // Classification
  isBreaking: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  language: { type: String, default: 'en' },
  
  // Timestamp for time-series
  publishedAt: { type: Date, required: true },
  scrapedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Compound index for efficient time-series queries
newsSchema.index({ ticker: 1, timestamp: -1 });
newsSchema.index({ timestamp: -1 });
newsSchema.index({ themes: 1, sentimentScore: -1 });
newsSchema.index({ sector: 1, timestamp: -1 });

// TTL index to auto-expire old data (optional, configurable)
// newsSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // 90 days

export const MarketNews = mongoose.model('MarketNews', newsSchema);
