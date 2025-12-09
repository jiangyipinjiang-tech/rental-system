const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

async function testMemoryMongo() {
  console.log('=== 内存型 MongoDB 测试 ===');
  
  let mongoServer;
  
  try {
    // 1. 创建内存型 MongoDB 服务器
    console.log('\n1. 创建内存型 MongoDB 服务器...');
    mongoServer = await MongoMemoryServer.create({
      instance: {
        port: 51854, // 固定端口以便测试
        dbName: 'house_rental' // 固定数据库名
      },
      autoStart: true
    });
    
    const uri = mongoServer.getUri();
    console.log('   ✓ 服务器创建成功');
    console.log('   URI:', uri);
    
    // 2. 连接到 MongoDB
    console.log('\n2. 连接到 MongoDB...');
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('   ✓ MongoDB 连接成功');
    
    // 3. 创建简单的数据模型
    console.log('\n3. 创建数据模型...');
    const TestSchema = new mongoose.Schema({
      name: String,
      value: Number
    });
    const TestModel = mongoose.model('Test', TestSchema);
    console.log('   ✓ 数据模型创建成功');
    
    // 4. 测试数据插入
    console.log('\n4. 测试数据插入...');
    const testData = new TestModel({
      name: '测试数据',
      value: 123
    });
    await testData.save();
    console.log('   ✓ 数据插入成功');
    
    // 5. 测试数据查询
    console.log('\n5. 测试数据查询...');
    const foundData = await TestModel.findOne({ name: '测试数据' });
    console.log('   ✓ 数据查询成功:', foundData);
    
    // 6. 测试数据更新
    console.log('\n6. 测试数据更新...');
    foundData.value = 456;
    await foundData.save();
    console.log('   ✓ 数据更新成功');
    
    // 7. 测试数据删除
    console.log('\n7. 测试数据删除...');
    await TestModel.deleteOne({ _id: foundData._id });
    const deletedData = await TestModel.findOne({ _id: foundData._id });
    if (!deletedData) {
      console.log('   ✓ 数据删除成功');
    }
    
    // 8. 测试断开连接
    console.log('\n8. 断开 MongoDB 连接...');
    await mongoose.disconnect();
    console.log('   ✓ MongoDB 连接已断开');
    
    // 9. 停止内存型 MongoDB 服务器
    console.log('\n9. 停止内存型 MongoDB 服务器...');
    await mongoServer.stop();
    console.log('   ✓ 服务器已停止');
    
    console.log('\n🎉 所有测试通过！内存型 MongoDB 工作正常。');
    return true;
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    console.error('   详细错误:', error);
    
    // 清理资源
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
    
    return false;
  }
}

// 运行测试
testMemoryMongo().then(success => {
  process.exit(success ? 0 : 1);
});
