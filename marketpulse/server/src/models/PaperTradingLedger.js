import mongoose from 'mongoose';

// Paper trading transaction ledger for virtual trading sandbox
const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Transaction details
  ticker: { type: String, required: true },
  action: { type: String, enum: ['buy', 'sell'], required: true },
  quantity: { type: Number, required: true },
  pricePerShare: { type: Number, required: true },
  totalValue: { type: Number, required: true },
  
  // Order metadata
  orderType: { type: String, enum: ['market', 'limit', 'stop-loss'], default: 'market' },
  limitPrice: Number,
  stopLossPrice: Number,
  targetPrice: Number,
  
  // Execution details
  executedAt: { type: Date, default: Date.now },
  triggeredBy: {
    type: String,
    enum: ['manual', 'alert', 'strategy', 'rebalance'],
  },
  relatedAlertId: { type: mongoose.Schema.Types.ObjectId, ref: 'Alert' },
  
  // P&L tracking
  realizedPnL: { type: Number, default: 0 },
  holdingPeriodDays: Number,
  
  // Notes
  notes: String,
  strategy: String,
}, {
  timestamps: true,
});

const paperTradingPortfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  
  // Virtual cash balance
  cashBalance: { type: Number, default: 1000000 }, // Start with 10 Lakhs virtual
  
  // Current holdings
  holdings: [{
    ticker: String,
    quantity: Number,
    averagePrice: Number,
    currentPrice: Number,
    investedValue: Number,
    currentValue: Number,
    unrealizedPnL: Number,
    unrealizedPnLPercent: Number,
  }],
  
  // Portfolio summary
  totalInvestedValue: { type: Number, default: 0 },
  totalCurrentValue: { type: Number, default: 0 },
  totalUnrealizedPnL: { type: Number, default: 0 },
  totalRealizedPnL: { type: Number, default: 0 },
  portfolioValue: { type: Number, default: 1000000 },
  overallReturnPercent: { type: Number, default: 0 },
  
  // Statistics
  totalTrades: { type: Number, default: 0 },
  winningTrades: { type: Number, default: 0 },
  losingTrades: { type: Number, default: 0 },
  winRate: { type: Number, default: 0 },
  avgWinAmount: Number,
  avgLossAmount: Number,
  profitFactor: Number,
  
  // Reset tracking
  createdAt: { type: Date, default: Date.now },
  lastResetAt: Date,
  resetCount: { type: Number, default: 0 },
}, {
  timestamps: true,
});

transactionSchema.index({ userId: 1, executedAt: -1 });
transactionSchema.index({ userId: 1, ticker: 1 });

export const PaperTradingLedger = mongoose.model('PaperTradingLedger', transactionSchema);
export const PaperTradingPortfolio = mongoose.model('PaperTradingPortfolio', paperTradingPortfolioSchema);
