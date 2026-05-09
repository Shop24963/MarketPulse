import mongoose from 'mongoose';

const holdingSchema = new mongoose.Schema({
  ticker: { type: String, required: true },
  companyName: String,
  quantity: { type: Number, default: 0 },
  averagePrice: { type: Number, default: 0 },
  currentPrice: { type: Number, default: 0 },
  investedValue: { type: Number, default: 0 },
  currentValue: { type: Number, default: 0 },
  unrealizedPnL: { type: Number, default: 0 },
  unrealizedPnLPercent: { type: Number, default: 0 },
  
  // Tax lot tracking for tax-loss harvesting
  taxLots: [{
    purchaseDate: Date,
    quantity: Number,
    pricePerShare: Number,
    totalCost: Number,
    isSold: { type: Boolean, default: false },
    soldDate: Date,
    soldPrice: Number,
  }],
  
  // Sector classification
  sector: String,
  industry: String,
  
  // Broker source
  brokerName: String,
}, { _id: false });

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  // Holdings array
  holdings: [holdingSchema],
  
  // Portfolio summary
  totalInvestedValue: { type: Number, default: 0 },
  totalCurrentValue: { type: Number, default: 0 },
  totalUnrealizedPnL: { type: Number, default: 0 },
  totalUnrealizedPnLPercent: { type: Number, default: 0 },
  
  // Sector allocation analysis
  sectorAllocation: [{
    sector: String,
    percentage: Number,
    value: Number,
    alertThreshold: { type: Number, default: 30 }, // Alert if > 30%
  }],
  
  // Risk metrics
  riskMetrics: {
    concentrationRisk: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    beta: Number,
    sharpeRatio: Number,
    maxDrawdown: Number,
  },
  
  // Tax-loss harvesting opportunities
  taxLossHarvesting: [{
    ticker: String,
    unrealizedLoss: Number,
    purchaseDate: Date,
    holdingDays: Number,
    isEligibleForHarvesting: Boolean,
    estimatedTaxSaving: Number,
  }],
  
  // Last sync info
  lastSyncedAt: Date,
  syncStatus: {
    type: String,
    enum: ['pending', 'syncing', 'completed', 'failed'],
    default: 'pending',
  },
}, {
  timestamps: true,
});

portfolioSchema.index({ userId: 1 });
portfolioSchema.index({ userId: 1, 'holdings.ticker': 1 });

// Virtual for March 31st deadline proximity
portfolioSchema.virtual('daysToTaxDeadline').get(function() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const deadline = new Date(currentYear, 2, 31); // March 31
  if (now > deadline) {
    deadline.setFullYear(currentYear + 1);
  }
  const diffTime = deadline - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

export const UserPortfolio = mongoose.model('UserPortfolio', portfolioSchema);
