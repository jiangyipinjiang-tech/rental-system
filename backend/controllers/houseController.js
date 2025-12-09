const House = require('../models/House');

// helper: 根据请求构建完整文件 URL，便于前端直接访问
const buildFileUrl = (req, filename) => `${req.protocol}://${req.get('host')}/uploads/${filename}`;

// helper: 将相对上传路径规范化为完整 URL
const normalizePhotoUrls = (obj, req) => {
  if (!obj) return obj;
  const photoFields = ['现场照片', '房屋信息照片', '合同照片', '客户资料照片'];
  photoFields.forEach(field => {
    if (obj[field] && Array.isArray(obj[field])) {
      obj[field] = obj[field].map(p => {
        if (!p) return p;
        if (p.startsWith('http')) return p;
        if (p.startsWith('/uploads/')) return `${req.protocol}://${req.get('host')}${p}`;
        return p;
      });
    }
  });
  return obj;
};

// 获取所有房屋信息
exports.getAllHouses = async (req, res) => {
  try {
    const { status, type, minRent, maxRent } = req.query;
    let query = {};
    
    if (status) query.status = status;
    if (type) query.type = type;
    
    // 添加租金范围筛选
    if (minRent || maxRent) {
      query.rent = {};
      if (minRent) query.rent.$gte = parseInt(minRent);
      if (maxRent) query.rent.$lte = parseInt(maxRent);
    }
    
    let houses = await House.find(query).populate('tenant', 'name phone').lean();
    // 规范化 URL
    houses = houses.map(h => normalizePhotoUrls(h, req));
    res.status(200).json({ success: true, data: houses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取单个房屋信息
exports.getHouseById = async (req, res) => {
  try {
    let house = await House.findById(req.params.id).populate('tenant', 'name phone').lean();
    if (!house) {
      return res.status(404).json({ success: false, message: '房屋不存在' });
    }
    house = normalizePhotoUrls(house, req);
    res.status(200).json({ success: true, data: house });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 创建房屋信息
exports.createHouse = async (req, res) => {
  try {
    // 添加调试信息到控制器
    console.log('===== 房屋控制器调试信息 =====');
    console.log('请求方法:', req.method);
    console.log('是否有文件:', !!req.files);
    if (req.files) {
      console.log('文件数量:', Array.isArray(req.files) ? req.files.length : Object.keys(req.files).length);
      console.log('文件结构:', JSON.stringify(req.files, null, 2));
    }
    console.log('请求体:', JSON.stringify(req.body, null, 2));
    console.log('==============================');

    // 初始化照片对象
    let photos = {
      '现场照片': [],
      '房屋信息照片': [],
      '合同照片': [],
      '客户资料照片': []
    };

    // 简化文件处理逻辑，确保能处理所有上传方式
    console.log('===== 文件上传调试信息 =====');
    console.log('req.files:', req.files ? JSON.stringify(req.files) : 'undefined');
    console.log('req.file:', req.file ? JSON.stringify(req.file) : 'undefined');
    console.log('Content-Type:', req.headers['content-type']);
    console.log('请求体:', JSON.stringify(req.body, null, 2));
    console.log('===========================');

    // 统一处理文件，支持多种上传方式
    const allFiles = [];
    
    // 处理数组形式的文件
    if (Array.isArray(req.files)) {
      allFiles.push(...req.files);
    }
    // 处理对象形式的文件
    else if (req.files && typeof req.files === 'object') {
      Object.values(req.files).forEach(fileList => {
        if (Array.isArray(fileList)) {
          allFiles.push(...fileList);
        } else {
          allFiles.push(fileList);
        }
      });
    }
    // 处理单个文件
    else if (req.file) {
      allFiles.push(req.file);
    }
    
    // 字段名映射：将英文/乱码字段名映射到正确的中文字段名
    const fieldNameMap = {
      'sitePhotos': '现场照片',
      'infoPhotos': '房屋信息照片',
      'contractPhotos': '合同照片',
      'clientPhotos': '客户资料照片',
      // 处理可能的乱码情况
      'ç°åºç§ç': '现场照片',
      'æ¿å±ä¿¡æ¯ç§ç': '房屋信息照片'
    };
    
    // 将所有文件添加到对应字段
    allFiles.forEach(file => {
      console.log('处理文件:', { fieldname: file.fieldname, filename: file.filename });
      // 获取映射后的正确字段名
      const mappedFieldName = fieldNameMap[file.fieldname] || file.fieldname || '现场照片';
      if (!photos[mappedFieldName]) {
        photos[mappedFieldName] = [];
      }
      const fileUrl = buildFileUrl(req, file.filename);
      photos[mappedFieldName].push(fileUrl);
      console.log('添加到', mappedFieldName, ':', fileUrl);
    });
    
    console.log('最终照片对象:', photos);

    // 打印处理后的照片对象
    console.log('处理后的照片对象:', photos);

    // 从认证用户获取房东ID
    const landlordId = req.user._id;

    // 解析JSON字符串字段
    const houseData = { ...req.body };
    if (houseData.facilities) {
      try {
        houseData.facilities = JSON.parse(houseData.facilities);
      } catch (parseError) {
        // 如果解析失败，设置为空数组
        houseData.facilities = [];
      }
    }

    const house = await House.create({
      ...houseData,
      ...photos,
      landlord: landlordId
    });

    res.status(201).json({ success: true, data: house });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 更新房屋信息
exports.updateHouse = async (req, res) => {
  try {
    const house = await House.findById(req.params.id);
    if (!house) {
      return res.status(404).json({ success: false, message: '房屋不存在' });
    }

    // 处理上传的照片，转换为前端可访问的URL
    // 支持两种上传方式：fields() 和 any()
    let photos = {};

    // 情况1: 使用fields()上传，文件按字段名分组
    if (req.files && typeof req.files === 'object' && !Array.isArray(req.files)) {
      photos['现场照片'] = req.files['现场照片'] ? req.files['现场照片'].map(file => buildFileUrl(req, file.filename)) : house['现场照片'];
      photos['房屋信息照片'] = req.files['房屋信息照片'] ? req.files['房屋信息照片'].map(file => buildFileUrl(req, file.filename)) : house['房屋信息照片'];
      photos['合同照片'] = req.files['合同照片'] ? req.files['合同照片'].map(file => buildFileUrl(req, file.filename)) : house['合同照片'];
      photos['客户资料照片'] = req.files['客户资料照片'] ? req.files['客户资料照片'].map(file => buildFileUrl(req, file.filename)) : house['客户资料照片'];
    }
    // 情况2: 使用any()上传，文件在数组中
    else if (req.files && Array.isArray(req.files)) {
      // 按字段名分组文件
      const filesByField = req.files.reduce((acc, file) => {
        if (!acc[file.fieldname]) {
          acc[file.fieldname] = [];
        }
        acc[file.fieldname].push(file);
        return acc;
      }, {});

      // 转换为前端可访问的URL
      photos['现场照片'] = filesByField['现场照片'] ? filesByField['现场照片'].map(file => buildFileUrl(req, file.filename)) : house['现场照片'];
      photos['房屋信息照片'] = filesByField['房屋信息照片'] ? filesByField['房屋信息照片'].map(file => buildFileUrl(req, file.filename)) : house['房屋信息照片'];
      photos['合同照片'] = filesByField['合同照片'] ? filesByField['合同照片'].map(file => buildFileUrl(req, file.filename)) : house['合同照片'];
      photos['客户资料照片'] = filesByField['客户资料照片'] ? filesByField['客户资料照片'].map(file => buildFileUrl(req, file.filename)) : house['客户资料照片'];
    } else {
      // 没有上传新文件，使用原有照片
      photos['现场照片'] = house['现场照片'];
      photos['房屋信息照片'] = house['房屋信息照片'];
      photos['合同照片'] = house['合同照片'];
      photos['客户资料照片'] = house['客户资料照片'];
    }

    // 解析JSON字符串字段
    const houseData = { ...req.body };
    if (houseData.facilities) {
      try {
        houseData.facilities = JSON.parse(houseData.facilities);
      } catch (parseError) {
        // 如果解析失败，保持原有值
        houseData.facilities = house.facilities;
      }
    }

    const updatedHouse = await House.findByIdAndUpdate(
      req.params.id,
      { ...houseData, ...photos, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: updatedHouse });
  } catch (error) {
    console.error('更新房屋错误:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// 删除房屋信息
exports.deleteHouse = async (req, res) => {
  try {
    const house = await House.findById(req.params.id);
    if (!house) {
      return res.status(404).json({ success: false, message: '房屋不存在' });
    }

    await house.deleteOne();
    res.status(200).json({ success: true, message: '房屋信息已删除' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 更新房屋租赁状态
exports.updateHouseStatus = async (req, res) => {
  try {
    const house = await House.findById(req.params.id);
    if (!house) {
      return res.status(404).json({ success: false, message: '房屋不存在' });
    }

    house.status = req.body.status;
    if (req.body.status === 'rented') {
      house.tenant = req.body.tenant;
    } else {
      house.tenant = null;
    }

    const updatedHouse = await house.save();
    res.status(200).json({ success: true, data: updatedHouse });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取房东的房屋列表
exports.getLandlordHouses = async (req, res) => {
  try {
    let houses = await House.find({ landlord: req.user._id }).populate('tenant', 'name phone').lean();
    houses = houses.map(h => normalizePhotoUrls(h, req));
    res.status(200).json({ success: true, data: houses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};