const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

// 加载环境变量，指定.env文件路径
dotenv.config({ path: path.join(__dirname, '.env') });

// 启动程序主流程：先连接数据库，连接成功后再监听端口
const startServer = async () => {
  // 连接数据库（connectDB 会在失败时记录日志，但这里等待其完成以确保回退内存 DB 可用）
  await connectDB();

  // 创建Express应用
  const app = express();

  // 设置中间件
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 设置静态文件服务
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // 注册路由
  app.use('/api/users', require('./routes/userRoutes'));
  app.use('/api/houses', require('./routes/houseRoutes'));
  app.use('/api/leases', require('./routes/leaseRoutes'));
  app.use('/api/payments', require('./routes/paymentRoutes'));
  app.use('/api/tenants', require('./routes/tenantRoutes'));

  // 配置前端路由fallback
  const frontendDir = path.join(__dirname, '../frontend/dist');
  
  // 设置静态文件服务
  app.use(express.static(frontendDir));

  // 根路径
  app.get('/', (req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
  });

  // 客户端路由fallback - 所有非API请求都返回index.html
  app.get('*', (req, res) => {
    // 排除API路径
    if (!req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      res.sendFile(path.join(frontendDir, 'index.html'));
    } else {
      res.status(404).send('Not Found');
    }
  });

  // 监听端口
  const PORT = process.env.PORT || 5007;
  app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error('启动服务器失败:', err);
  process.exit(1);
});