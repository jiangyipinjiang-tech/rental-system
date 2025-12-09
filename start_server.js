const path = require('path');
const fs = require('fs');

// 确保工作目录正确
process.chdir(path.join(__dirname, 'backend'));
console.log('当前工作目录:', process.cwd());

// 设置环境变量
envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  console.log('加载环境变量文件:', envFile);
  require('dotenv').config({ path: envFile });
}

// 捕获所有错误
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err);
  console.error('异常堆栈:', err.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
  console.error('Promise:', promise);
});

process.on('exit', (code) => {
  console.log('进程退出，退出码:', code);
});

process.on('SIGINT', () => {
  console.log('收到SIGINT信号');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('收到SIGTERM信号');
  process.exit(0);
});

// 尝试启动服务器
console.log('尝试启动服务器...');
try {
  require('./server.js');
} catch (err) {
  console.error('启动服务器时出错:', err);
  process.exit(1);
}

console.log('服务器启动代码已执行');