import mongoose from 'mongoose';

// Advanced logic alerts with custom triggers
const alertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  
  // Alert identification
  name: { type: String, required: true },
  description: String,
  isActive: { type: Boolean, default: true, index: true },
  
  // Trigger conditions (complex logic)
  triggerType: {
    type: String,
    enum: ['price', 'volume', 'sentiment', 'technical', 'corporate-action', 'custom'],
    required: true,
  },
  
  // Ticker/sector targeting
  ticker: String,
  sector: String,
  applyToPortfolio: { type: Boolean, default: false },
  
  // Condition builders (supports AND/OR logic)
  conditions: [{
    field: {
      type: String,
      enum: ['price', 'priceChange', 'priceChangePercent', 'volume', 'volumeRatio', 
             'sentimentScore', 'rsi', 'macd', 'sma20', 'sma50', 'sma200', 
             'promoterBuying', 'newsCount', 'bulkDeal'],
    },
    operator: {
      type: String,
      enum: ['>', '<', '>=', '<=', '==', '!=', 'crosses_above', 'crosses_below'],
    },
    value: Number,
    logicalOperator: { type: String, enum: ['AND', 'OR'], default: 'AND' },
  }],
  
  // Example: "Price down 5% + News Sentiment > 80"
  // conditions: [
  //   { field: 'priceChangePercent', operator: '<', value: -5, logicalOperator: 'AND' },
  //   { field: 'sentimentScore', operator: '>', value: 80 }
  // ]
  
  // Thresholds and timing
  timeFrame: {
    type: String,
    enum: ['1m', '5m', '15m', '30m', '1h', '1d', '1w'],
    default: '1d',
  },
  cooldownMinutes: { type: Number, default: 60 }, // Prevent alert spam
  
  // Notification settings
  notificationChannels: [{
    type: String,
    enum: ['push', 'email', 'whatsapp', 'sms'],
  }],
  notifyOnce: { type: Boolean, default: false },
  
  // Alert history
  triggeredCount: { type: Number, default: 0 },
  lastTriggeredAt: Date,
  
  // Paper trading integration
  autoPaperTrade: {
    enabled: { type: Boolean, default: false },
    action: { type: String, enum: ['buy', 'sell', 'watch'] },
    quantity: Number,
    stopLoss: Number,
    target: Number,
  },
}, {
  timestamps: true,
});

alertSchema.index({ userId: 1, isActive: 1 });
alertSchema.index({ ticker: 1, isActive: 1 });

export const Alert = mongoose.model('Alert', alertSchema);
