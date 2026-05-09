import mongoose from 'mongoose';

// Time-series collection for corporate actions and insider tracking
const corporateActionSchema = new mongoose.Schema({
  // Core identification
  ticker: { type: String, required: true, index: true },
  companyName: String,
  sector: String,
  
  // Action type
  actionType: {
    type: String,
    enum: ['earnings', 'dividend', 'split', 'bonus', 'rights', 'ipo', 'merger', 'demerger', 'buyback'],
    required: true,
    index: true,
  },
  
  // Action details
  title: { type: String, required: true },
  description: String,
  announcementDate: Date,
  recordDate: Date,
  exDate: Date,
  actionDate: { type: Date, index: true },
  paymentDate: Date,
  
  // Financial details
  dividendAmount: Number,
  dividendType: { type: String, enum: ['interim', 'final', 'special'] },
  splitRatio: String, // e.g., "1:10"
  bonusRatio: String, // e.g., "1:2"
  rightsPrice: Number,
  rightsRatio: String,
  
  // Earnings specific
  earningsData: {
    quarter: String, // e.g., "Q3 FY24"
    fiscalYear: Number,
    revenue: Number,
    netProfit: Number,
    eps: Number,
    ebitda: Number,
    yoyRevenueGrowth: Number,
    yoyProfitGrowth: Number,
    estimatedEps: Number,
    surprisePercent: Number,
  },
  
  // Insider/Whale tracking (Bulk/Block deals, Promoter changes)
  isInsider: { type: Boolean, default: false, index: true },
  insiderType: {
    type: String,
    enum: ['bulk-deal', 'block-deal', 'promoter-buying', 'promoter-selling', 'pledge', 'unpledge'],
  },
  insiderDetails: {
    partyName: String,
    partyType: { type: String, enum: ['promoter', 'promoter-group', 'investor', 'fiis', 'diis', 'other'] },
    transactionType: { type: String, enum: ['buy', 'sell'] },
    quantity: Number,
    pricePerShare: Number,
    totalValue: Number,
    shareholdingBefore: Number,
    shareholdingAfter: Number,
    percentageChange: Number,
    exchange: { type: String, enum: ['NSE', 'BSE'] },
  },
  
  // AI summary for earnings
  aiSummary: {
    outlook: [String],
    risks: [String],
    capex: [String],
    managementCommentary: String,
  },
  
  // Source and verification
  source: { type: String, enum: ['nse', 'bse', 'company-filing', 'news'] },
  filingUrl: String,
  isVerified: { type: Boolean, default: false },
  
  // Notification flags
  notificationSent: { type: Boolean, default: false },
  
  // Timestamp
  publishedAt: { type: Date, default: Date.now },
  scrapedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Indexes for efficient queries
corporateActionSchema.index({ ticker: 1, actionDate: -1 });
corporateActionSchema.index({ actionType: 1, actionDate: -1 });
corporateActionSchema.index({ isInsider: 1, timestamp: -1 });
corporateActionSchema.index({ 'insiderDetails.partyType': 1, actionDate: -1 });
corporateActionSchema.index({ sector: 1, actionDate: -1 });

export const CorporateAction = mongoose.model('CorporateAction', corporateActionSchema);
