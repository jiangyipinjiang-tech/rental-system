const axios = require('axios');
const dayjs = require('dayjs');
require('dotenv').config();

// 支持通过环境变量配置短信服务地址与账号
const SMS_API_BASE = process.env.SMS_API_BASE || 'http://47.98.207.80:8888';
const SMS_ACCOUNT = process.env.SMS_ACCOUNT || '13921532623';
const SMS_PASSWORD = process.env.SMS_PASSWORD || '52013414jyp1';

class SMSService {
  constructor() {
    this.client = axios.create({
      baseURL: SMS_API_BASE,
      timeout: 10_000,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // 基础发送函数：不同接口可能命名不同，这里采用 POST /send 的通用实现，并回退到 /sms/send
  async _postSend(payload) {
    const candidates = ['/send', '/sms/send', '/api/send'];
    let lastError = null;
    for (const p of candidates) {
      try {
        const resp = await this.client.post(p, payload);
        return { success: true, data: resp.data };
      } catch (err) {
        lastError = err;
      }
    }
    return { success: false, message: lastError ? lastError.message : '未知错误' };
  }

  // 发送普通短信（传入手机号与文本）
  async sendSMS(phone, message) {
    try {
      const payload = {
        account: SMS_ACCOUNT,
        password: SMS_PASSWORD,
        phone,
        content: message
      };

      // 尝试发送
      const result = await this._postSend(payload);
      if (!result.success) {
        console.error('短信发送失败:', result.message);
        return { success: false, message: result.message };
      }

      // 如果外部接口返回标准格式，返回 success
      return { success: true, message: '短信发送已请求', data: result.data };
    } catch (error) {
      console.error('短信发送异常:', error.message);
      return { success: false, message: error.message };
    }
  }

  async sendRentReminder(tenant, house, payment) {
    const phone = tenant.phone;
    const dueDate = dayjs(payment.dueDate).format('YYYY-MM-DD');
    const message = `【租金提醒】尊敬的${tenant.name}，您在${house.address}的房租${payment.amount}元将于${dueDate}到期，请及时缴纳。`;
    return await this.sendSMS(phone, message);
  }

  async sendPaymentSuccess(tenant, house, payment) {
    const phone = tenant.phone;
    const payDate = dayjs(payment.paymentDate || new Date()).format('YYYY-MM-DD');
    const message = `【支付成功】尊敬的${tenant.name}，您已于${payDate}成功支付房屋${house.address}租金${payment.amount}元，感谢。`;
    return await this.sendSMS(phone, message);
  }

  async sendOverdueReminder(tenant, house, payment) {
    const phone = tenant.phone;
    const dueDate = dayjs(payment.dueDate).format('YYYY-MM-DD');
    const message = `【逾期提醒】尊敬的${tenant.name}，您在${house.address}的房租${payment.amount}元已于${dueDate}到期尚未支付，请尽快处理。`;
    return await this.sendSMS(phone, message);
  }

  // 将租客信息短信发送给房东（触发于租客创建或更新并关联房屋时）
  async sendTenantInfoSMS(landlord, tenant, house) {
    try {
      const phone = landlord.phone;
      const message = `【新租客信息】尊敬的${landlord.name}，租客${tenant.name}（电话：${tenant.phone}）已关联到您的房源${house.address}。身份证：${tenant.idCard || '无'}。`;
      return await this.sendSMS(phone, message);
    } catch (error) {
      console.error('发送房东租客通知短信失败:', error.message);
      return { success: false, message: error.message };
    }
  }
}

module.exports = new SMSService();