const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');
const House = require('../models/House');

async function run() {
  await connectDB();
  try {
    const landlord = await User.findOne({ email: 'auto_landlord@example.com' });
    if (!landlord) {
      console.error('未找到 landlord 用户，请先注册。');
      process.exit(1);
    }

    const house = await House.create({
      address: '自动脚本创建：测试小区 C303',
      type: '一室一厅',
      area: 48,
      rent: 3200,
      deposit: 3200,
      orientation: '南',
      floor: 3,
      totalFloors: 6,
      facilities: ['空调', '热水器'],
      description: '由脚本创建的测试房源',
      landlord: landlord._id
    });

    console.log('创建房源成功：', house._id.toString());
    await mongoose.disconnect();
  } catch (err) {
    console.error('创建房源失败：', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

run();
