const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();

// 设置中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 模拟数据库连接状态
let isDatabaseConnected = false;

// 测试路由 - 无需数据库连接
app.get('/api/test', (req, res) => {
  res.json({
    message: '服务器正常运行！',
    databaseConnected: isDatabaseConnected,
    timestamp: new Date().toISOString()
  });
});

// 用户模型（简化版）
const UserSchema = new mongoose.Schema({
  name: String,
  phone: String,
  password: String,
  role: String
});
const User = mongoose.model('User', UserSchema);

// 房屋模型（简化版）
const HouseSchema = new mongoose.Schema({
  address: String,
  type: String,
  area: Number,
  rent: Number,
  "现场照片": [String],
  "房屋信息照片": [String]
});
const House = mongoose.model('House', HouseSchema);

// 测试数据库连接
async function testDatabaseConnection() {
  try {
    console.log('正在连接到内存型MongoDB...');
    
    // 连接到内存型MongoDB（使用 mongoose 的 in-memory 特性）
    await mongoose.connect('mongodb://localhost:27017/house_rental_test', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    });
    
    isDatabaseConnected = true;
    console.log('✓ 数据库连接成功！');
    console.log('数据库名称:', mongoose.connection.name);
    
    // 测试基本的数据库操作
    console.log('\n测试数据库基本操作...');
    
    // 创建测试用户
    const testUser = new User({
      name: '测试用户',
      phone: '13800138000',
      password: 'password123',
      role: 'landlord'
    });
    await testUser.save();
    console.log('✓ 测试用户创建成功');
    
    // 创建测试房屋
    const testHouse = new House({
      address: '测试地址',
      type: '公寓',
      area: 80,
      rent: 3000,
      "现场照片": ['photo1.jpg', 'photo2.jpg'],
      "房屋信息照片": ['info1.jpg', 'info2.jpg']
    });
    await testHouse.save();
    console.log('✓ 测试房屋创建成功');
    
    // 查询测试数据
    const users = await User.find();
    const houses = await House.find();
    console.log('✓ 数据查询成功');
    console.log('   用户数量:', users.length);
    console.log('   房屋数量:', houses.length);
    
  } catch (error) {
    console.error('✗ 数据库连接或操作失败:', error.message);
    isDatabaseConnected = false;
  }
}

// 监听端口
const PORT = process.env.PORT || 5007;

app.listen(PORT, async () => {
  console.log(`\n=== 测试服务器启动 ===`);
  console.log(`服务器运行在 http://localhost:${PORT}`);
  
  // 测试数据库连接
  await testDatabaseConnection();
  
  console.log(`\n=== API 端点 ===`);
  console.log(`GET  /api/test - 测试服务器状态`);
  console.log(`\n服务器已启动并准备就绪！`);
});
