import mongoose from 'mongoose';

// AES-256 encrypted storage for broker API credentials
const vaultKeySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  brokerName: {
    type: String,
    enum: ['zerodha', 'upstox', 'groww', 'angelone', 'fyers'],
    required: true,
  },
  
  // Encrypted credentials (AES-256)
  encryptedData: {
    type: String,
    required: true,
  },
  iv: {
    type: String,
    required: true,
  },
  authTag: {
    type: String,
  },
  
  // Metadata
  isActive: { type: Boolean, default: true },
  lastRotatedAt: Date,
  expiresAt: Date,
}, {
  timestamps: true,
});

vaultKeySchema.index({ userId: 1, brokerName: 1 });

export const VaultKey = mongoose.model('VaultKey', vaultKeySchema);
