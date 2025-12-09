const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const { MongoMemoryServer } = require('mongodb-memory-server');
const os = require('os');
const path = require('path');

// Helper: create an in-memory mongod with retries and verbose logging
async function createInMemoryMongo(options = {}) {
  const maxRetries = options.retries || 2;
  const binaryVersion = options.binaryVersion || process.env.MEMORY_MONGO_VERSION || undefined;
  const downloadDir = options.downloadDir || path.join(os.tmpdir(), 'mongodb-download');

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`创建 mongodb-memory-server (attempt ${attempt}/${maxRetries})...`);
      const mongod = await MongoMemoryServer.create({
        binary: binaryVersion ? { version: binaryVersion, downloadDir } : { downloadDir },
        autoStart: true
      });

      console.log('mongodb-memory-server 已创建，URI:', mongod.getUri());
      return mongod;
    } catch (err) {
      console.error(`创建内存 MongoDB 失败（attempt ${attempt}）:`, err && err.message ? err.message : err);
      if (attempt === maxRetries) throw err;
      console.log('等待 1s 后重试...');
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}

const connectDB = async () => {
  // 优先使用环境变量指定的 MONGO_URI
  let uri = process.env.MONGO_URI;

  // 仅在测试环境允许使用内存型 MongoDB 回退（避免开发/生产环境意外使用或下载二进制）
  const isTestEnv = process.env.NODE_ENV === 'test';

  // 如果未提供 MONGO_URI 且不是测试/开发环境，跳过数据库连接（保持服务器可启动，但数据库功能不可用）
  if (!uri && !isTestEnv && process.env.NODE_ENV !== 'development') {
    console.warn('警告: 未设置 MONGO_URI，且当前非测试/开发环境。将跳过数据库连接，数据库功能将不可用。');
    return;
  }

  // 在测试或开发环境下，使用内存数据库以便无需外部 MongoDB
  if (!uri && (isTestEnv || process.env.NODE_ENV === 'development')) {
    console.log(`${process.env.NODE_ENV}环境下未检测到 MONGO_URI，准备启动 mongodb-memory-server...`);
    try {
      const mongod = await createInMemoryMongo({ retries: 3 });
      uri = mongod.getUri();
      console.log('内存 MongoDB URI:', uri);
    } catch (memErr) {
      console.error('启动内存 MongoDB 失败（测试/开发环境）:', memErr && memErr.message ? memErr.message : memErr);
      // 继续，让后续连接尝试抛出更具体的错误
    }
  }

  try {
    console.log('正在连接数据库...');
    console.log('MONGO_URI:', uri);

    // 连接数据库
    await mongoose.connect(uri, {
      // mongoose >=6 不再需要 useNewUrlParser 等选项，但保留一些超时控制
      serverSelectionTimeoutMS: 10000
    });

    console.log('✓ MongoDB 连接成功!');
    console.log('数据库名称:', mongoose.connection.name);
    console.log('数据库主机:', mongoose.connection.host);
    console.log('数据库端口:', mongoose.connection.port);
  } catch (error) {
    console.error('✗ MongoDB 连接失败:');
    console.error('错误信息:', error.message);
    console.error('完整错误对象:', JSON.stringify(error, null, 2));

    // 如果原先使用的是外部 MONGO_URI，且没有强制禁用内存回退，则尝试使用 mongodb-memory-server 回退
    // 在测试或开发环境下尝试回退到内存型 MongoDB
    if (isTestEnv || process.env.NODE_ENV === 'development') {
      try {
        console.log(`${process.env.NODE_ENV}环境：尝试回退到内存型 MongoDB（mongodb-memory-server）...`);
        const mongod = await createInMemoryMongo({ retries: 3 });
        const memUri = mongod.getUri();
        console.log('内存型 MongoDB URI:', memUri);
        await mongoose.connect(memUri, { serverSelectionTimeoutMS: 10000 });
        console.log('✓ 已连接到内存型 MongoDB (fallback)');
        return;
      } catch (memErr) {
        console.error('回退到内存 MongoDB 失败（测试/开发环境）:', memErr && memErr.message ? memErr.message : memErr);
      }
    }

    console.error('⚠️  服务器将继续运行，但数据库功能将不可用');
    // 不再退出程序，让服务器继续运行
  }
};

module.exports = connectDB;