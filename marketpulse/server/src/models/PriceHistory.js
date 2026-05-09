import mongoose from 'mongoose';

// Time-series collection for price history (optimized for high-frequency data)
const priceSchema = new mongoose.Schema({
  ticker: { type: String, required: true },
  
  // OHLCV data
  open: { type: Number, required: true },
  high: { type: Number, required: true },
  low: { type: Number, required: true },
  close: { type: Number, required: true },
  volume: { type: Number, required: true },
  
  // Additional metrics
  vwap: Number,
  turnover: Number,
  deliverableVolume: Number,
  deliverablePercent: Number,
  
  // Technical indicators (pre-calculated)
  sma20: Number,
  sma50: Number,
  sma200: Number,
  ema12: Number,
  ema26: Number,
  rsi: Number,
  macd: Number,
  macdSignal: Number,
  bollingerBands: {
    upper: Number,
    middle: Number,
    lower: Number,
  },
  
  // Timestamp - critical for time-series
  timestamp: { type: Date, required: true, index: true },
  
  // Data frequency
  frequency: {
    type: String,
    enum: ['1m', '5m', '15m', '30m', '1h', '1d', '1w'],
    default: '1d',
  },
}, {
  timestamps: true,
});

// Compound index for efficient time-range queries
priceSchema.index({ ticker: 1, timestamp: -1 });
priceSchema.index({ ticker: 1, frequency: 1, timestamp: -1 });

export const PriceHistory = mongoose.model('PriceHistory', priceSchema);
