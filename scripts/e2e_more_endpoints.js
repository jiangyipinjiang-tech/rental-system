(async () => {
  const base = 'http://localhost:5005/api';
  const rand = Date.now();
  const admin = { name: 'Auto Admin', email: `admin_${rand}@example.com`, password: 'admin123', role: 'admin', phone: '13100000000' };
  const tenant = { name: 'Auto Tenant', email: `tenant_${rand}@example.com`, password: 'tenant123', role: 'tenant', phone: '13900000000' };

  async function safeJson(res) {
    try { return await res.json(); } catch (e) { return { _raw: await res.text() }; }
  }

  function print(title, status, body) {
    console.log('--- ' + title + ' ---');
    console.log('status:', status);
    console.log('body:', JSON.stringify(body, null, 2));
    console.log('--------------------');
  }

  try {
    // 注册 admin
    let r = await fetch(base + '/users/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(admin) });
    const regAdmin = await safeJson(r); print('REGISTER ADMIN', r.status, regAdmin);

    // 注册 tenant
    r = await fetch(base + '/users/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tenant) });
    const regTenant = await safeJson(r); print('REGISTER TENANT', r.status, regTenant);

    // 登录 admin
    r = await fetch(base + '/users/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: admin.email, password: admin.password }) });
    const loginAdmin = await safeJson(r); print('LOGIN ADMIN', r.status, loginAdmin);
    const adminToken = loginAdmin?.data?.token;

    // 登录 tenant
    r = await fetch(base + '/users/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: tenant.email, password: tenant.password }) });
    const loginTenant = await safeJson(r); print('LOGIN TENANT', r.status, loginTenant);
    const tenantToken = loginTenant?.data?.token;

    // 使用 tenant token 获取租客租约
    r = await fetch(base + '/leases/tenant/me', { method: 'GET', headers: { Authorization: `Bearer ${tenantToken}` } });
    const tenantLeases = await safeJson(r); print('GET /leases/tenant/me', r.status, tenantLeases);

    // 使用 tenant token 获取租客支付记录
    r = await fetch(base + '/payments/tenant/me', { method: 'GET', headers: { Authorization: `Bearer ${tenantToken}` } });
    const tenantPayments = await safeJson(r); print('GET /payments/tenant/me', r.status, tenantPayments);

    // 使用 admin token 获取所有房屋
    r = await fetch(base + '/houses', { method: 'GET', headers: { Authorization: `Bearer ${adminToken}` } });
    const allHouses = await safeJson(r); print('GET /houses (admin)', r.status, allHouses);

    // 使用 admin token 获取所有租客
    r = await fetch(base + '/tenants', { method: 'GET', headers: { Authorization: `Bearer ${adminToken}` } });
    const allTenants = await safeJson(r); print('GET /tenants (admin)', r.status, allTenants);

    process.exit(0);
  } catch (err) {
    console.error('E2E_MORE ERROR:', err);
    process.exit(2);
  }
})();
