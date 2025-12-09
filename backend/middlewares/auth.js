const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 认证中间件
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: '未授权访问，请先登录' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: '无效的token，请重新登录' });
  }
};

// 管理员权限中间件
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ success: false, message: '需要管理员权限' });
  }
};

// 租客权限中间件
exports.tenant = (req, res, next) => {
  if (req.user && req.user.role === 'tenant') {
    next();
  } else {
    return res.status(403).json({ success: false, message: '需要租客权限' });
  }
};

// 房东权限中间件
exports.landlord = (req, res, next) => {
  if (req.user && req.user.role === 'landlord') {
    next();
  } else {
    return res.status(403).json({ success: false, message: '需要房东权限' });
  }
};