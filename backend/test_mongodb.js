const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// 创建房屋模型
const HouseSchema = new mongoose.Schema({
  address: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['公寓', '别墅', '平房', '其他'],
    default: '公寓'
  },
  area: {
    type: Number,
    required: true
  },
  rent: {
    type: Number,
    required: true
  },
  bedrooms: {
    type: Number,
    required: true,
    min: 1
  },
  livingRooms: {
    type: Number,
    required: true,
    min: 0
  },
  "现场照片": [String],
  "房屋信息照片": [String],
  landlord: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['available', 'rented', 'pending'],
    default: 'available'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const House = mongoose.model('House', HouseSchema);

async function testMongoDB() {
  console.log('开始测试MongoDB连接和CRUD操作...');
  
  let mongoServer;
  
  try {
    // 创建内存型MongoDB服务器
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    
    console.log('✓ 内存型MongoDB服务器创建成功');
    console.log('  URI:', uri);
    
    // 连接到MongoDB
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000
    });
    
    console.log('✓ MongoDB连接成功');
    
    // 测试创建操作
    console.log('\n1. 测试创建房屋信息...');
    const newHouse = new House({
      address: '测试地址',
      type: '公寓',
      area: 80,
      rent: 3000,
      bedrooms: 2,
      livingRooms: 1,
      "现场照片": ['photo1.jpg', 'photo2.jpg'],
      "房屋信息照片": ['info1.jpg', 'info2.jpg']
    });
    
    const savedHouse = await newHouse.save();
    console.log('  ✓ 房屋信息创建成功:', savedHouse._id);
    
    // 测试查询操作
    console.log('\n2. 测试查询房屋信息...');
    const foundHouse = await House.findById(savedHouse._id);
    console.log('  ✓ 房屋信息查询成功:', foundHouse.address);
    
    // 测试更新操作
    console.log('\n3. 测试更新房屋信息...');
    foundHouse.rent = 3500;
    foundHouse.address = '更新后的测试地址';
    const updatedHouse = await foundHouse.save();
    console.log('  ✓ 房屋信息更新成功，新租金:', updatedHouse.rent);
    
    // 测试列表查询
    console.log('\n4. 测试查询房屋列表...');
    const houses = await House.find();
    console.log('  ✓ 房屋列表查询成功，共', houses.length, '条记录');
    
    // 测试删除操作
    console.log('\n5. 测试删除房屋信息...');
    await House.findByIdAndDelete(savedHouse._id);
    const deletedHouse = await House.findById(savedHouse._id);
    if (!deletedHouse) {
      console.log('  ✓ 房屋信息删除成功');
    }
    
    // 再次查询列表确认删除
    const finalHouses = await House.find();
    console.log('  ✓ 删除后房屋列表共', finalHouses.length, '条记录');
    
    console.log('\n🎉 所有MongoDB CRUD操作测试成功！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    console.error('  详细错误:', error);
    return false;
  } finally {
    // 关闭连接和服务器
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('\n✓ MongoDB连接已关闭');
    }
    
    if (mongoServer) {
      await mongoServer.stop();
      console.log('✓ 内存型MongoDB服务器已停止');
    }
  }
  
  return true;
}

// 运行测试
testMongoDB().then(success => {
  if (success) {
    console.log('\n✅ MongoDB测试完成，功能正常！');
    process.exit(0);
  } else {
    console.log('\n❌ MongoDB测试失败！');
    process.exit(1);
  }
});
