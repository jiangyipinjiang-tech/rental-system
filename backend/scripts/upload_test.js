const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

// 用法: node upload_test.js <TOKEN|auto> <LOCAL_FILE_PATH>
// 如果传入 token 为 "auto" 则脚本会尝试使用示例账号自动登录
// 例如: node upload_test.js auto "uploads/1765190443885-test_photo.png"

async function main() {
  const [, , tokenArg, filePath] = process.argv;
  let token = tokenArg;
  if (!token || !filePath) {
    console.error('Usage: node upload_test.js <TOKEN> <LOCAL_FILE_PATH>');
    process.exit(1);
  }

  // 如果 tokenArg 为 'auto'，尝试使用示例用户登录获取 token
  if (tokenArg === 'auto') {
    try {
      const loginRes = await axios.post('http://localhost:5007/api/users/login', {
        identifier: 'tenant@example.com',
        password: 'tenant123'
      }, { headers: { 'Content-Type': 'application/json' } });
      token = loginRes.data.data.token || loginRes.data.token || loginRes.data;
      console.log('自动登录成功，获取 token:', token);
    } catch (err) {
      console.warn('自动登录失败，尝试注册临时测试用户并登录');
      try {
        const tempEmail = `upload_test_${Date.now()}@example.com`;
        const regRes = await axios.post('http://localhost:5007/api/users/register', {
          name: 'upload_test_user',
          email: tempEmail,
          password: 'testpassword',
          role: 'tenant',
          phone: `139000${Math.floor(Math.random()*9000+1000)}`
        }, { headers: { 'Content-Type': 'application/json' } });
        console.log('注册临时用户成功，邮箱:', tempEmail);
        const loginRes2 = await axios.post('http://localhost:5007/api/users/login', {
          identifier: tempEmail,
          password: 'testpassword'
        }, { headers: { 'Content-Type': 'application/json' } });
        token = loginRes2.data.data.token || loginRes2.data.token || loginRes2.data;
        console.log('临时用户登录成功，获取 token:', token);
      } catch (regErr) {
        console.error('注册或登录临时用户失败，请手工提供 token');
        if (regErr.response) console.error(regErr.response.data);
        process.exit(1);
      }
    }
  }

  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
    process.exit(1);
  }

  const form = new FormData();
  form.append('contractPhotos', fs.createReadStream(filePath));

  try {
    const res = await axios.post('http://localhost:5007/api/users/upload-contract-photo', form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${token}`
      },
      maxBodyLength: Infinity
    });
    console.log('Response status:', res.status);
    console.log('Response data:', res.data);
  } catch (err) {
    if (err.response) {
      console.error('Server responded:', err.response.status, err.response.data);
    } else {
      console.error('Request error:', err.message);
    }
    process.exit(1);
  }
}

main();
