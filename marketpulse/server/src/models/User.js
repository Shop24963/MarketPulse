import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    select: false,
  },
  googleId: {
    type: String,
    sparse: true,
  },
  name: {
    type: String,
    required: true,
  },
  avatar: String,
  phone: String,
  
  // Subscription & Profile
  subscriptionTier: {
    type: String,
    enum: ['free', 'basic', 'premium', 'enterprise'],
    default: 'free',
  },
  subscriptionExpiry: Date,
  riskProfile: {
    type: String,
    enum: ['conservative', 'moderate', 'aggressive'],
    default: 'moderate',
  },
  
  // Preferences
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      whatsapp: { type: Boolean, default: false },
    },
    sectors: [String],
    watchlistTickers: [String],
  },
  
  // Broker connections (references to vault)
  connectedBrokers: [{
    brokerName: {
      type: String,
      enum: ['zerodha', 'upstox', 'groww', 'angelone', 'fyers'],
    },
    isConnected: { type: Boolean, default: false },
    lastSyncedAt: Date,
    vaultKeyId: { type: mongoose.Schema.Types.ObjectId, ref: 'VaultKey' },
  }],
  
  // Tax settings
  taxSettings: {
    financialYearStart: { type: String, default: '2024-04-01' },
    shortTermGainRate: { type: Number, default: 15 },
    longTermGainRate: { type: Number, default: 10 },
    exemptionLimit: { type: Number, default: 100000 },
  },
}, {
  timestamps: true,
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);
