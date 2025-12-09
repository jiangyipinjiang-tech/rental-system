const axios = require('axios');

// 用法: node create_lease_test.js
// 脚本行为：注册临时租客 -> 登录 -> 获取一个可租房源 -> 提交租赁申请

async function main() {
  try {
    // 1) 注册临时租客
    const email = `lease_test_${Date.now()}@example.com`;
    const password = 'testlease123';
    console.log('注册临时租客:', email);
    await axios.post('http://localhost:5007/api/users/register', {
      name: 'lease_test_user',
      email,
      password,
      role: 'tenant',
      phone: `139000${Math.floor(Math.random()*9000+1000)}`
    }, { headers: { 'Content-Type': 'application/json' } });

    // 2) 登录
    const loginRes = await axios.post('http://localhost:5007/api/users/login', {
      identifier: email,
      password
    }, { headers: { 'Content-Type': 'application/json' } });
    const token = loginRes.data.data.token || loginRes.data.token || loginRes.data;
    console.log('登录成功，token 截断:', token ? token.slice(0,20) + '...' : '无');

    // 3) 获取房源列表
    const housesRes = await axios.get('http://localhost:5007/api/houses');
    const houses = housesRes.data.data || housesRes.data;
    if (!houses || houses.length === 0) {
      console.error('没有可用房源，先创建一个房源再重试');
      process.exit(1);
    }
    const house = houses[0];
    console.log('选定房源:', house._id || house.id || house);

    // 4) 提交租赁申请（租期1年，从今天起）
    const now = new Date();
    const oneYear = new Date(); oneYear.setFullYear(oneYear.getFullYear()+1);
    const leaseData = {
      house: house._id || house.id,
      startDate: now.toISOString(),
      endDate: oneYear.toISOString(),
      monthlyRent: house.rent || 1000,
      rentDate: 5
    };

    const leaseRes = await axios.post('http://localhost:5007/api/leases', leaseData, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    console.log('租赁申请响应状态:', leaseRes.status);
    console.log('租赁申请响应数据:', leaseRes.data);
  } catch (err) {
    if (err.response) {
      console.error('服务器返回错误:', err.response.status, err.response.data);
    } else {
      console.error('请求错误:', err.message);
    }
    process.exit(1);
  }
}

main();
