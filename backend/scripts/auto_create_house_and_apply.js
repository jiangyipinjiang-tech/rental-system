const axios = require('axios');

async function reqJson(method, url, data, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await axios({ method, url, data, headers });
  return res.data || res;
}

async function main() {
  try {
    // 1. 创建临时房东
    const landlordEmail = `landlord_auto_${Date.now()}@example.com`;
    const landlordPwd = 'Landlord123!';
    console.log('Register landlord:', landlordEmail);
    await reqJson('post', 'http://localhost:5007/api/users/register', {
      name: 'auto_landlord',
      email: landlordEmail,
      password: landlordPwd,
      role: 'landlord',
      phone: `139000${Math.floor(Math.random()*9000+1000)}`
    });

    // 2. 登录房东
    const loginL = await reqJson('post', 'http://localhost:5007/api/users/login', { identifier: landlordEmail, password: landlordPwd });
    const landlordToken = loginL.data ? loginL.data.token || loginL.data.token : (loginL.token || loginL.data);
    console.log('Landlord token obtained');

    // 3. 创建房源
    const housePayload = {
      address: '自动创建地址 测试小区 A101',
      type: '一室一厅',
      area: 50,
      rent: 2800,
      deposit: 2800,
      description: '由自动化脚本创建的测试房源'
    };
    console.log('Creating house...');
    const createdHouse = await reqJson('post', 'http://localhost:5007/api/houses', housePayload, landlordToken);
    console.log('House created:', createdHouse.data ? createdHouse.data._id || createdHouse.data.id : createdHouse);
    const houseId = createdHouse.data ? createdHouse.data._id : createdHouse._id || createdHouse.data;

    // 4. 创建临时租客
    const tenantEmail = `tenant_auto_${Date.now()}@example.com`;
    const tenantPwd = 'Tenant123!';
    console.log('Register tenant:', tenantEmail);
    await reqJson('post', 'http://localhost:5007/api/users/register', {
      name: 'auto_tenant',
      email: tenantEmail,
      password: tenantPwd,
      role: 'tenant',
      phone: `139100${Math.floor(Math.random()*9000+1000)}`
    });

    // 5. 登录租客
    const loginT = await reqJson('post', 'http://localhost:5007/api/users/login', { identifier: tenantEmail, password: tenantPwd });
    const tenantToken = loginT.data ? loginT.data.token || loginT.data.token : (loginT.token || loginT.data);
    console.log('Tenant token obtained');

      // 6. 为测试方便，创建一个临时管理员来由管理员接口创建租赁合同（管理员接口会生成租金记录并更新房屋状态）
      const adminEmail = `admin_auto_${Date.now()}@example.com`;
      const adminPwd = 'Admin123!';
      console.log('Register admin:', adminEmail);
      await reqJson('post', 'http://localhost:5007/api/users/register', {
        name: 'auto_admin',
        email: adminEmail,
        password: adminPwd,
        role: 'admin',
        phone: `139200${Math.floor(Math.random()*9000+1000)}`
      });
      const loginAdmin = await reqJson('post', 'http://localhost:5007/api/users/login', { identifier: adminEmail, password: adminPwd });
      const adminToken = loginAdmin.data ? loginAdmin.data.token || loginAdmin.data.token : (loginAdmin.token || loginAdmin.data);
      console.log('Admin token obtained');

      // 7. 管理员创建租赁合同（指定 tenant）
      const tenantId = (loginT.data && loginT.data._id) || (loginT._id) || null;
      const now = new Date();
      const oneYear = new Date(); oneYear.setFullYear(oneYear.getFullYear()+1);
      const leaseDataAdmin = {
        house: houseId,
        tenant: tenantId,
        startDate: now.toISOString(),
        endDate: oneYear.toISOString(),
        monthlyRent: housePayload.rent,
        rentDate: 5,
        status: 'active'
      };
      console.log('Admin submitting lease creation...');
      const leaseRes = await reqJson('post', 'http://localhost:5007/api/leases', leaseDataAdmin, adminToken);
      console.log('Lease (admin) response:', leaseRes);

  } catch (err) {
    if (err.response) {
      try {
        console.error('Server error:', err.response.status, JSON.stringify(err.response.data, null, 2));
      } catch (e) {
        console.error('Server error (non-json):', err.response.status, err.response.data);
      }
    } else {
      console.error('Error:', err.stack || err.message || err);
    }
    process.exit(1);
  }
}

main();
