const User = require('../models/User');
const House = require('../models/House');
const smsService = require('../utils/smsService');

// 获取所有租客
exports.getTenants = async (req, res) => {
  try {
    const tenants = await User.find({ role: 'tenant' }).select('-password');
    res.status(200).json({ success: true, data: tenants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取单个租客
exports.getTenantById = async (req, res) => {
  try {
    const tenant = await User.findById(req.params.id).select('-password');
    if (!tenant) {
      return res.status(404).json({ success: false, message: '租客不存在' });
    }
    if (tenant.role !== 'tenant') {
      return res.status(404).json({ success: false, message: '该用户不是租客' });
    }
    res.status(200).json({ success: true, data: tenant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 创建租客
exports.createTenant = async (req, res) => {
  try {
    const { name, phone, idCard, wechat, contractPhotos, house } = req.body;

    // 验证必填字段
    if (!name || !phone || !idCard) {
      return res.status(400).json({ success: false, message: '姓名、手机号和身份证号为必填项' });
    }

    // 检查手机号是否已存在
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: '该手机号已被注册' });
    }

    // 创建租客用户
    const tenant = await User.create({
      name,
      phone,
      idCard,
      wechat,
      contractPhotos,
      house,
      role: 'tenant',
      password: phone.substring(phone.length - 6) // 默认密码为手机号后6位
    });

    // 如果租客关联了房源，发送短信提醒给房东
    if (house) {
      try {
        const houseInfo = await House.findById(house).populate('landlord');
        if (houseInfo && houseInfo.landlord) {
          await smsService.sendTenantInfoSMS(houseInfo.landlord, tenant, houseInfo);
        }
      } catch (smsError) {
        console.error('发送短信失败:', smsError.message);
        // 短信发送失败不影响主流程
      }
    }

    // 返回创建的租客信息，不包含密码
    const tenantResponse = { ...tenant._doc };
    delete tenantResponse.password;

    res.status(201).json({ success: true, data: tenantResponse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 更新租客信息
exports.updateTenant = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, idCard, wechat, contractPhotos, house } = req.body;

    // 查找租客
    const tenant = await User.findById(id);
    if (!tenant) {
      return res.status(404).json({ success: false, message: '租客不存在' });
    }
    if (tenant.role !== 'tenant') {
      return res.status(404).json({ success: false, message: '该用户不是租客' });
    }

    // 更新租客信息
    if (name) tenant.name = name;
    if (phone) tenant.phone = phone;
    if (idCard) tenant.idCard = idCard;
    if (wechat) tenant.wechat = wechat;
    if (contractPhotos) tenant.contractPhotos = contractPhotos;
    if (house) tenant.house = house;

    // 保存更新后的租客信息
    await tenant.save();

    // 如果租客关联了房源，发送短信提醒给房东
    const houseId = house || tenant.house;
    if (houseId) {
      try {
        const houseInfo = await House.findById(houseId).populate('landlord');
        if (houseInfo && houseInfo.landlord) {
          await smsService.sendTenantInfoSMS(houseInfo.landlord, tenant, houseInfo);
        }
      } catch (smsError) {
        console.error('发送短信失败:', smsError.message);
        // 短信发送失败不影响主流程
      }
    }

    // 返回更新后的租客信息，不包含密码
    const tenantResponse = { ...tenant._doc };
    delete tenantResponse.password;

    res.status(200).json({ success: true, data: tenantResponse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 删除租客
exports.deleteTenant = async (req, res) => {
  try {
    const { id } = req.params;

    // 查找租客
    const tenant = await User.findById(id);
    if (!tenant) {
      return res.status(404).json({ success: false, message: '租客不存在' });
    }
    if (tenant.role !== 'tenant') {
      return res.status(404).json({ success: false, message: '该用户不是租客' });
    }

    // 删除租客
    await tenant.remove();

    res.status(200).json({ success: true, message: '租客删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};