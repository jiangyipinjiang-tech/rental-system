const mongoose = require('mongoose');

const HouseSchema = new mongoose.Schema({
  address: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true, // 如：一室一厅、两室一厅等
    enum: ['一室一厅', '两室一厅', '三室一厅', '三室两厅', '四室两厅', '其他']
  },
  area: {
    type: Number,
    required: true, // 面积（平方米）
    min: 0
  },
  rent: {
    type: Number,
    required: true, // 租金（元/月）
    min: 0
  },
  deposit: {
    type: Number,
    required: true, // 押金（元）
    min: 0
  },
  orientation: {
    type: String, // 朝向
    enum: ['东', '南', '西', '北', '东南', '西南', '东北', '西北']
  },
  floor: {
    type: Number, // 楼层
    min: 1
  },
  totalFloors: {
    type: Number, // 总楼层
    min: 1
  },
  facilities: [{
    type: String // 设施
  }],
  description: {
    type: String // 房屋描述
  },
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'rented'],
    default: 'available'
  },
 现场照片: [{
    type: String
  }],
 房屋信息照片: [{
    type: String
  }],
 合同照片: [{
    type: String
  }],
 客户资料照片: [{
    type: String
  }],
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

module.exports = mongoose.model('House', HouseSchema);