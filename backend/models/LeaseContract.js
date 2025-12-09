const mongoose = require('mongoose');

const LeaseContractSchema = new mongoose.Schema({
  house: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'House',
    required: true
  },
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  rentDate: {
    type: Number,
    required: true // 每月收租日（1-31）
  },
  rentAmount: {
    type: Number,
    required: true
  },
  contractPhotos: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'terminated'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LeaseContract', LeaseContractSchema);