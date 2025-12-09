const http = require('http');
// 使用 IPv4 地址以避免在某些 Windows 环境下通过 'localhost' 解析到 IPv6 导致连接失败
const url = 'http://127.0.0.1:3001/';
const req = http.get(url, (res) => {
  console.log('STATUS', res.statusCode);
  res.resume();
  res.on('end', () => process.exit(0));
});
req.on('error', (e) => {
  console.log('NO_RESPONSE', e.message);
  process.exit(1);
});
req.setTimeout(5000, () => { console.log('NO_RESPONSE timeout'); process.exit(1); });
