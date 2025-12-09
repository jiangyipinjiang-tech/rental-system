const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');
const House = require('../models/House');
const LeaseContract = require('../models/LeaseContract');
const RentPayment = require('../models/RentPayment');

async function seed() {
  await connectDB();

  try {
    console.log('清理旧数据...');
    await User.deleteMany({});
    await House.deleteMany({});
    await LeaseContract.deleteMany({});
    await RentPayment.deleteMany({});

    console.log('创建用户...');
    const admin = await User.create({ name: '管理员', email: 'admin@example.com', password: 'admin123', role: 'admin', phone: '13800000000' });
    const landlord = await User.create({ name: '房东甲', email: 'landlord@example.com', password: 'landlord123', role: 'landlord', phone: '13800000001' });
    const tenant = await User.create({ name: '租客乙', email: 'tenant@example.com', password: 'tenant123', role: 'tenant', phone: '13800000002' });

    console.log('创建房源...');
    const house1 = await House.create({ address: '北京市朝阳区示例小区A101', type: '一室一厅', area: 45, rent: 3500, deposit: 3500, landlord: landlord._id, status: 'available' });
    const house2 = await House.create({ address: '北京市海淀区示例小区B202', type: '两室一厅', area: 75, rent: 6500, deposit: 6500, landlord: landlord._id, status: 'available' });

    console.log('创建租赁合同与支付记录（示例）...');
    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);

    const lease = await LeaseContract.create({ house: house1._id, tenant: tenant._id, startDate, endDate, rentDate: 5, rentAmount: house1.rent, status: 'active' });

    // 创建前三个月的租金记录
    const payments = [];
    for (let i = 0; i < 3; i++) {
      const due = new Date();
      due.setMonth(due.getMonth() + i);
      due.setDate(5);

      const p = await RentPayment.create({ leaseContract: lease._id, tenant: tenant._id, house: house1._id, amount: house1.rent, dueDate: due, status: i === 0 ? 'paid' : 'pending' });
      payments.push(p);
    }

    console.log('示例数据创建完成');
    console.log({ admin: admin._id.toString(), landlord: landlord._id.toString(), tenant: tenant._id.toString(), house1: house1._id.toString(), lease: lease._id.toString() });

    // 断开数据库连接
    await mongoose.disconnect();
    console.log('数据库连接关闭');
  } catch (err) {
    console.error('初始化数据失败:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
