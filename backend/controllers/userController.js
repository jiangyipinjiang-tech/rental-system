const User = require('../models/User');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { uploadMultiple } = require('../middlewares/upload');

// 生成JWT令牌
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// 用户注册
exports.register = async (req, res) => {
  try {
    console.log('收到注册请求:', req.body);
    
    // 检查数据库连接状态
    if (mongoose.connection.readyState !== 1) {
      console.log('数据库未连接，无法执行注册操作');
      return res.status(500).json({ success: false, message: '数据库连接失败，请稍后重试' });
    }
    
    const { name, email, password, role, phone } = req.body;

    // 检查请求数据是否完整
    if (!name || !email || !password || !role || !phone) {
      console.log('注册请求数据不完整:', { name, email, password, role, phone });
      return res.status(400).json({ success: false, message: '无效的用户数据，缺少必要字段' });
    }

    // 检查邮箱是否已存在
    console.log('检查邮箱是否已存在:', email);
    const userExistsByEmail = await User.findOne({ email });
    if (userExistsByEmail) {
      console.log('邮箱已被注册:', email);
      return res.status(400).json({ success: false, message: '该邮箱已被注册' });
    }

    // 检查手机号是否已存在
    console.log('检查手机号是否已存在:', phone);
    const userExistsByPhone = await User.findOne({ phone });
    if (userExistsByPhone) {
      console.log('手机号已被注册:', phone);
      return res.status(400).json({ success: false, message: '该手机号已被注册' });
    }

    // 创建新用户
    console.log('创建新用户:', { name, email, role, phone });
    const user = new User({
      name,
      email,
      password,
      role,
      phone
    });

    await user.save();
    console.log('用户创建成功:', user._id);

    // 生成JWT令牌
    const token = generateToken(user._id);
    console.log('生成JWT令牌成功:', user._id);

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: token
      }
    });
  } catch (error) {
    console.error('注册失败:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ success: false, message: error.message || '注册失败，请稍后重试' });
  }
};

// 用户登录
exports.login = async (req, res) => {
  try {
    console.log('收到登录请求:', req.body);
    const { identifier, password } = req.body;

    // 检查请求数据是否完整
    if (!identifier || !password) {
      console.log('登录请求数据不完整:', { identifier, password });
      return res.status(400).json({ success: false, message: '无效的登录数据，缺少必要字段' });
    }

    // 检查数据库连接状态
    if (mongoose.connection.readyState !== 1) {
      console.log('数据库未连接，无法执行登录操作');
      return res.status(500).json({ success: false, message: '数据库连接失败，请稍后重试' });
    }

    // 尝试通过手机号查询用户
    console.log('尝试通过手机号查询用户:', identifier);
    const userByPhone = await User.findOne({ phone: identifier });
    console.log('手机号查询结果:', userByPhone);

    // 尝试通过邮箱查询用户
    console.log('尝试通过邮箱查询用户:', identifier);
    const userByEmail = await User.findOne({ email: identifier });
    console.log('邮箱查询结果:', userByEmail);

    // 检查用户是否存在，支持手机号或邮箱登录
    const user = await User.findOne({ $or: [{ phone: identifier }, { email: identifier }] });
    console.log('最终查询结果:', user);
    
    if (!user) {
      console.log('用户不存在:', identifier);
      return res.status(400).json({ success: false, message: '手机号/邮箱或密码错误' });
    }

    // 验证密码
    console.log('用户存在，开始验证密码:', password);
    console.log('用户存储的密码哈希:', user.password);
    const isMatch = await user.matchPassword(password);
    console.log('密码验证结果:', isMatch);
    
    if (!isMatch) {
      console.log('密码错误:', identifier);
      return res.status(400).json({ success: false, message: '手机号或密码错误' });
    }

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        wechat: user.wechat,
        idCard: user.idCard,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取当前登录用户信息
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.status(200).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          wechat: user.wechat,
          idCard: user.idCard,
          contractPhotos: user.contractPhotos
        }
      });
    } else {
      res.status(404).json({ success: false, message: '用户不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 更新用户信息
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      user.wechat = req.body.wechat || user.wechat;
      user.idCard = req.body.idCard || user.idCard;
      user.contractPhotos = req.body.contractPhotos || user.contractPhotos;

      const updatedUser = await user.save();
      res.status(200).json({
        success: true,
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          phone: updatedUser.phone,
          wechat: updatedUser.wechat,
          idCard: updatedUser.idCard,
          contractPhotos: updatedUser.contractPhotos
        }
      });
    } else {
      res.status(404).json({ success: false, message: '用户不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 上传合同照片
exports.uploadContractPhoto = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    // 确保uploads目录存在
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }

    // 检查是否有文件上传（支持 multer.any() 返回的数组或 fields() 返回的对象）
    let uploadedFile = null;
    if (req.files) {
      // req.files 可能是数组（upload.any）
      if (Array.isArray(req.files)) {
        uploadedFile = req.files.find(f => f.fieldname === 'contractPhotos') || req.files[0];
      } else if (req.files.contractPhotos) {
        // multer.fields() 情况
        uploadedFile = Array.isArray(req.files.contractPhotos) ? req.files.contractPhotos[0] : req.files.contractPhotos;
      }
    } else if (req.file) {
      uploadedFile = req.file;
    }

    if (!uploadedFile) {
      return res.status(400).json({ success: false, message: '未收到照片文件' });
    }

    // 构建可直接访问的文件URL（包含主机和协议），便于前端直接展示
    const photoPath = `${req.protocol}://${req.get('host')}/uploads/${uploadedFile.filename}`;

    // 更新用户的合同照片列表
    if (!user.contractPhotos) {
      user.contractPhotos = [];
    }
    user.contractPhotos.push(photoPath);

    await user.save();

    res.status(200).json({
      success: true,
      message: '照片上传成功',
      url: photoPath
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
    console.error('上传合同照片错误:', error);
  }
}