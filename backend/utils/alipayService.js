// 模拟支付宝支付服务
const crypto = require('crypto');

// 支付宝配置（模拟）
const ALIPAY_CONFIG = {
  appId: '2021000119644555',
  privateKey: `-----BEGIN RSA PRIVATE KEY-----
MIICdgIBADANBgkqhkiG9w0BAQEFAASCAmAwggJcAgEAAoGBALXl42Y5U1Z+VxX3
8X8Z3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
-----END RSA PRIVATE KEY-----`,
  publicKey: `-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCXl42Y5U1Z+VxX38X8Z3X3X3X
3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X
3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X
X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X3X
-----END PUBLIC KEY-----`,
  gatewayUrl: 'https://openapi.alipaydev.com/gateway.do', // 沙箱环境
  notifyUrl: 'http://localhost:5005/api/payments/alipay/notify', // 回调地址
  returnUrl: 'http://localhost:5173/tenant/payments' // 同步返回地址
};

// 生成订单号
const generateTradeNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `RENT${timestamp}${random}`;
};

// 生成支付签名
const generateSign = (params) => {
  // 排序参数
  const sortedParams = Object.keys(params)
    .filter(key => key !== 'sign' && key !== 'sign_type' && params[key] !== undefined && params[key] !== '')
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  // 使用私钥签名
  const sign = crypto
    .createSign('RSA-SHA256')
    .update(sortedParams)
    .sign(ALIPAY_CONFIG.privateKey, 'base64');

  return encodeURIComponent(sign);
};

// 验证签名
const verifySign = (params) => {
  const sign = params.sign;
  delete params.sign;
  delete params.sign_type;

  // 排序参数
  const sortedParams = Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== '')
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  // 使用公钥验证签名
  const verify = crypto
    .createVerify('RSA-SHA256')
    .update(sortedParams)
    .verify(ALIPAY_CONFIG.publicKey, decodeURIComponent(sign), 'base64');

  return verify;
};

// 生成支付宝支付订单
const createPayment = async (paymentInfo) => {
  const { amount, orderTitle, returnUrl, notifyUrl, outTradeNo } = paymentInfo;
  
  const tradeNo = outTradeNo || generateTradeNo();
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', ' ');
  
  const params = {
    app_id: ALIPAY_CONFIG.appId,
    method: 'alipay.trade.page.pay',
    charset: 'UTF-8',
    sign_type: 'RSA2',
    timestamp: timestamp,
    version: '1.0',
    return_url: returnUrl || ALIPAY_CONFIG.returnUrl,
    notify_url: notifyUrl || ALIPAY_CONFIG.notifyUrl,
    biz_content: JSON.stringify({
      out_trade_no: tradeNo,
      product_code: 'FAST_INSTANT_TRADE_PAY',
      total_amount: amount.toFixed(2),
      subject: orderTitle,
      body: orderTitle
    })
  };
  
  // 生成签名
  const sign = generateSign(params);
  params.sign = sign;
  
  // 构建支付链接
  const paymentUrl = `${ALIPAY_CONFIG.gatewayUrl}?${Object.keys(params).map(key => `${key}=${params[key]}`).join('&')}`;
  
  return {
    success: true,
    data: {
      paymentUrl,
      outTradeNo: tradeNo,
      amount: amount.toFixed(2),
      subject: orderTitle
    }
  };
};

// 处理支付回调
const handleNotify = async (params) => {
  // 验证签名
  const isValid = verifySign(params);
  
  if (!isValid) {
    return { success: false, message: '签名验证失败' };
  }
  
  // 处理支付结果
  const { out_trade_no, trade_no, trade_status, total_amount, gmt_payment } = params;
  
  let paymentStatus = 'pending';
  if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
    paymentStatus = 'paid';
  } else if (trade_status === 'TRADE_CLOSED') {
    paymentStatus = 'closed';
  }
  
  return {
    success: true,
    data: {
      outTradeNo: out_trade_no,
      alipayTradeNo: trade_no,
      paymentStatus,
      totalAmount: parseFloat(total_amount),
      paymentTime: new Date(gmt_payment)
    }
  };
};

// 模拟支付成功
const simulatePaymentSuccess = async (outTradeNo) => {
  const now = new Date();
  
  return {
    success: true,
    data: {
      outTradeNo,
      alipayTradeNo: generateTradeNo(),
      paymentStatus: 'paid',
      totalAmount: 1000.00,
      paymentTime: now
    }
  };
};

module.exports = {
  createPayment,
  handleNotify,
  simulatePaymentSuccess,
  generateTradeNo
};