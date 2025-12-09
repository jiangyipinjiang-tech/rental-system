(async () => {
  const ts = Date.now();
  const email = `test_${ts}@example.com`;
  const password = '123456';
  const base = 'http://localhost:5005/api';

  async function safeJson(res) {
    try {
      return await res.json();
    } catch (e) {
      return { _rawText: await res.text() };
    }
  }

  function print(title, status, body) {
    console.log('--- ' + title + ' ---');
    console.log('status:', status);
    console.log('body:', JSON.stringify(body, null, 2));
    console.log('--------------------');
  }

  try {
    // 注册
    const regRes = await fetch(base + '/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Auto Test', email, password, role: 'tenant', phone: '13800138000' })
    });
    const regBody = await safeJson(regRes);
    print('REGISTER', regRes.status, regBody);

    // 登录
    const loginRes = await fetch(base + '/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const loginBody = await safeJson(loginRes);
    print('LOGIN', loginRes.status, loginBody);

    // 提取 token
    let token;
    if (loginBody && loginBody.data && loginBody.data.token) token = loginBody.data.token;
    else if (loginBody && loginBody.token) token = loginBody.token;

    if (!token) {
      console.error('未能获取 token，终止后续请求');
      process.exit(1);
    }

    // 获取当前用户信息
    const meRes = await fetch(base + '/users/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    const meBody = await safeJson(meRes);
    print('GET /users/me', meRes.status, meBody);

    process.exit(0);
  } catch (error) {
    console.error('脚本执行异常:', error);
    process.exit(2);
  }
})();
