const axios = require('axios');

(async function(){
  try{
    const api = axios.create({ baseURL: 'http://127.0.0.1:5007/api', timeout: 10000 });

    // 登录
    const loginResp = await api.post('/users/login', { identifier: 'auto_landlord@example.com', password: 'autoLandlord123' });
    const token = loginResp.data.data.token;
    console.log('获得 token:', token);

    // 创建房源
    const houseData = {
      address: 'HTTP脚本创建房源 D404',
      type: '一室一厅',
      area: 55,
      rent: 3800,
      deposit: 3800,
      orientation: '南',
      floor: 4,
      totalFloors: 7,
      facilities: ['空调','热水器','洗衣机'],
      description: '通过 Node axios 脚本创建的房源'
    };

    const createResp = await api.post('/houses', houseData, { headers: { Authorization: `Bearer ${token}` } });
    console.log('创建房源响应:', createResp.data);

    // 列出房源
    const listResp = await api.get('/houses');
    console.log('房源列表数量:', listResp.data.data.length);
    console.log('房源列表:', listResp.data.data.map(h=>({id:h._id,address:h.address,landlord:h.landlord})));
  }catch(err){
    if(err.response) console.error('请求失败:', err.response.data);
    else console.error('异常:', err.message);
    process.exit(1);
  }
})();
