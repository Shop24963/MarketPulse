import mongoose from 'mongoose';

// Thematic Discovery (Multibagger Scout) - Curated clusters
const themeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g., "Green Hydrogen", "Semiconductor Mission"
  description: String,
  
  // Theme categorization
  category: {
    type: String,
    enum: ['government-initiative', 'sector-trend', 'technology', 'commodity', 'policy-change'],
  },
  
  // Associated tickers
  tickers: [{
    ticker: String,
    companyName: String,
    weight: { type: Number, default: 1 }, // For portfolio-like weighting
    isLeader: { type: Boolean, default: false }, // Market leader in theme
  }],
  
  // Aggregated sentiment for the theme
  sentimentMetrics: {
    averageSentimentScore: { type: Number, default: 50 },
    sentimentTrend: { type: String, enum: ['improving', 'stable', 'declining'] },
    newsCount24h: Number,
    newsCount7d: Number,
  },
  
  // Contract wins / Order book data
  contractWins: [{
    companyName: String,
    ticker: String,
    contractValue: Number,
    contractType: String,
    announcedDate: Date,
    clientName: String,
    description: String,
  }],
  
  // Performance tracking
  performance: {
    dayChange: Number,
    weekChange: Number,
    monthChange: Number,
    yearChange: Number,
  },
  
  // Related themes
  relatedThemes: [String],
  
  // Metadata
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

themeSchema.index({ category: 1 });
themeSchema.index({ 'sentimentMetrics.averageSentimentScore': -1 });

export const Theme = mongoose.model('Theme', themeSchema);
