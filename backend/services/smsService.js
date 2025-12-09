const http = require('http');

// 短信接口配置
const SMS_CONFIG = {
  url: 'http://47.98.207.80:8888/',
  account: '13921532623',
  password: '5201314jyp1'
};

/**
 * 发送短信
 * @param {string} phoneNumber - 目标手机号码
 * @param {string} message - 短信内容
 * @returns {Promise<object>} - 短信发送结果
 */
exports.sendSMS = async (phoneNumber, message) => {
  return new Promise((resolve, reject) => {
    // 构建请求参数
    const params = new URLSearchParams();
    params.append('account', SMS_CONFIG.account);
    params.append('password', SMS_CONFIG.password);
    params.append('phone', phoneNumber);
    params.append('content', message);
    params.append('format', 'json');

    const postData = params.toString();

    // 解析URL
    const url = new URL(SMS_CONFIG.url);

    // 配置请求选项
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname || '/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    // 发送请求
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (error) {
          reject(new Error('解析短信接口响应失败: ' + error.message));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error('发送短信请求失败: ' + error.message));
    });

    // 写入请求体
    req.write(postData);
    req.end();
  });
};

/**
 * 发送租客信息提醒短信给房东
 * @param {object} landlord - 房东信息
 * @param {object} tenant - 租客信息
 * @param {object} house - 房屋信息
 * @returns {Promise<object>} - 短信发送结果
 */
exports.sendTenantInfoSMS = async (landlord, tenant, house) => {
  if (!landlord || !landlord.phone) {
    throw new Error('房东信息或手机号码缺失');
  }

  const message = `【房租租赁系统】尊敬的房东${landlord.name}，您的房源${house.address}已上传新的租客信息：租客姓名${tenant.name}，联系电话${tenant.phone}，请及时登录系统查看详情。`;

  return await exports.sendSMS(landlord.phone, message);
};
