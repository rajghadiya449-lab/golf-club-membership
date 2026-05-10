const mongoose = require('mongoose');

const membershipPurchaseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  purchaseReference: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  purchaserName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  planId: {
    type: String,
    required: true,
    trim: true
  },
  planName: {
    type: String,
    required: true,
    trim: true
  },
  billingCycle: {
    type: String,
    required: true,
    enum: ['monthly', 'annual']
  },
  startDate: {
    type: Date,
    required: true
  },
  paymentMethod: {
    type: String,
    required: true
  },
  onboardingTrack: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    default: 'active'
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('MembershipPurchase', membershipPurchaseSchema);
