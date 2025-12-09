const mongoose = require('mongoose');

const RentPaymentSchema = new mongoose.Schema({
  leaseContract: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LeaseContract',
    required: true
  },
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  house: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'House',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentDate: {
    type: Date
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending'
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  overdueReminderSent: {
    type: Boolean,
    default: false
  },
  // 支付宝支付相关字段
  paymentMethod: {
    type: String,
    enum: ['cash', 'alipay', 'wechat'],
    default: 'cash'
  },
  alipayTradeNo: {
    type: String
  },
  alipayPaymentTime: {
    type: Date
  },
  alipayPaymentStatus: {
    type: String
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

module.exports = mongoose.model('RentPayment', RentPaymentSchema);