const LeaseContract = require('../models/LeaseContract');
const House = require('../models/House');
const RentPayment = require('../models/RentPayment');
const dayjs = require('dayjs');

// helper: 根据请求构建完整文件 URL
const buildFileUrl = (req, filename) => `${req.protocol}://${req.get('host')}/uploads/${filename}`;

// helper: 规范化合同照片 URL（支持相对和绝对）
const normalizeLeasePhotos = (lease, req) => {
  if (!lease) return lease;
  if (lease.contractPhotos && Array.isArray(lease.contractPhotos)) {
    lease.contractPhotos = lease.contractPhotos.map(p => {
      if (!p) return p;
      if (p.startsWith('http')) return p;
      if (p.startsWith('/uploads/')) return `${req.protocol}://${req.get('host')}${p}`;
      return p;
    });
  }
  return lease;
};

// 获取所有租赁合同
exports.getAllLeases = async (req, res) => {
  try {
    let leases = await LeaseContract.find().populate('house', 'address').populate('tenant', 'name phone').lean();
    leases = leases.map(l => normalizeLeasePhotos(l, req));
    res.status(200).json({ success: true, data: leases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取单个租赁合同
exports.getLeaseById = async (req, res) => {
  try {
    let lease = await LeaseContract.findById(req.params.id)
      .populate('house', 'address')
      .populate('tenant', 'name phone').lean();
    if (!lease) {
      return res.status(404).json({ success: false, message: '租赁合同不存在' });
    }
    lease = normalizeLeasePhotos(lease, req);
    res.status(200).json({ success: true, data: lease });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取租客的租赁合同
exports.getTenantLeases = async (req, res) => {
  try {
    let leases = await LeaseContract.find({ tenant: req.user._id })
      .populate('house', 'address')
      .populate('tenant', 'name phone').lean();
    leases = leases.map(l => normalizeLeasePhotos(l, req));
    res.status(200).json({ success: true, data: leases });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取房东的租赁合同
exports.getLandlordLeases = async (req, res) => {
  try {
    // 查找房东所有的房屋
    const houses = await House.find({ landlord: req.user._id });
    const houseIds = houses.map(house => house._id);
    
    // 查找与这些房屋相关的合同
    let leases = await LeaseContract.find({ house: { $in: houseIds } })
      .populate('house', 'address')
      .populate('tenant', 'name phone').lean();
    leases = leases.map(l => normalizeLeasePhotos(l, req));
    res.status(500).json({ success: false, message: error.message });
  }
};

// 创建租赁合同
exports.createLease = async (req, res) => {
  try {
    // 判断是管理员创建合同还是租客申请租赁
    const isAdmin = req.user.role === 'admin';
    
    // 处理上传的合同照片，支持 any() 返回的数组或 fields() 返回的对象
    let contractPhotos = [];
    if (req.files) {
      if (Array.isArray(req.files)) {
        const files = req.files.filter(f => f.fieldname === 'contractPhotos');
        contractPhotos = files.map(f => buildFileUrl(req, f.filename));
      } else if (req.files['contractPhotos']) {
        contractPhotos = Array.isArray(req.files['contractPhotos']) ? req.files['contractPhotos'].map(f => buildFileUrl(req, f.filename)) : [buildFileUrl(req, req.files['contractPhotos'].filename)];
      }
    } else if (req.file) {
      contractPhotos = [buildFileUrl(req, req.file.filename)];
    }
    
    // 如果是租客申请租赁，自动设置租客ID和默认状态
    const leaseData = {
      ...req.body,
      contractPhotos,
      tenant: isAdmin ? req.body.tenant : req.user._id,
      status: isAdmin ? (req.body.status || 'active') : 'pending',
      rentAmount: req.body.monthlyRent // 确保租金金额正确设置
    };

    // 创建租赁合同
    const lease = await LeaseContract.create(leaseData);

    // 如果是管理员直接创建的合同，则更新房屋状态为已租并生成租金记录
    if (isAdmin) {
      // 更新房屋状态为已租
      await House.findByIdAndUpdate(req.body.house, {
        status: 'rented',
        tenant: req.body.tenant
      });

      // 生成租金支付记录
      const startDate = dayjs(req.body.startDate);
      const endDate = dayjs(req.body.endDate);
      const rentDate = req.body.rentDate;

      // 为每个月生成租金支付记录
      let currentDate = startDate;
      // 使用 leaseData.rentAmount 或备用字段作为租金金额
      const rentAmount = leaseData.rentAmount || req.body.monthlyRent || req.body.rentAmount || req.body.rent;
      while (currentDate.isBefore(endDate)) {
        // 计算本月的到期日
        const dueDate = currentDate.date(rentDate);
        
        // DEBUG: 输出用于排查 rentAmount
        console.log('DEBUG RentPayment create -> rentAmount:', rentAmount, 'tenant:', req.body.tenant, 'house:', req.body.house);

        // 创建租金支付记录（确保 amount 始终存在）
        await RentPayment.create({
          leaseContract: lease._id,
          tenant: req.body.tenant,
          house: req.body.house,
          amount: Number(req.body.monthlyRent || leaseData.rentAmount || req.body.rentAmount || req.body.rent || 0),
          dueDate: dueDate.toDate(),
          status: 'pending'
        });

        // 下一个月
        currentDate = currentDate.add(1, 'month');
      }
    }

    res.status(201).json({ success: true, data: lease });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 更新租赁合同
exports.updateLease = async (req, res) => {
  try {
    const lease = await LeaseContract.findById(req.params.id);
    if (!lease) {
      return res.status(404).json({ success: false, message: '租赁合同不存在' });
    }

    // 处理上传的合同照片（更新）
    let contractPhotos = lease.contractPhotos || [];
    if (req.files) {
      if (Array.isArray(req.files)) {
        const files = req.files.filter(f => f.fieldname === 'contractPhotos');
        if (files.length) {
          contractPhotos = files.map(f => buildFileUrl(req, f.filename));
        }
      } else if (req.files['contractPhotos']) {
        contractPhotos = Array.isArray(req.files['contractPhotos']) ? req.files['contractPhotos'].map(f => buildFileUrl(req, f.filename)) : [buildFileUrl(req, req.files['contractPhotos'].filename)];
      }
    } else if (req.file) {
      contractPhotos = [buildFileUrl(req, req.file.filename)];
    }

    const updatedLease = await LeaseContract.findByIdAndUpdate(
      req.params.id,
      { ...req.body, contractPhotos, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('house', 'address').populate('tenant', 'name phone');

    res.status(200).json({ success: true, data: updatedLease });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 删除租赁合同
exports.deleteLease = async (req, res) => {
  try {
    const lease = await LeaseContract.findById(req.params.id);
    if (!lease) {
      return res.status(404).json({ success: false, message: '租赁合同不存在' });
    }

    // 更新房屋状态为闲置
    await House.findByIdAndUpdate(lease.house, {
      status: 'available',
      tenant: null
    });

    // 删除相关的租金支付记录
    await RentPayment.deleteMany({ leaseContract: lease._id });

    // 删除租赁合同
    await lease.deleteOne();

    res.status(200).json({ success: true, message: '租赁合同已删除' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};