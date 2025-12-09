const express = require('express');
const router = express.Router();
const { 
  getAllHouses, 
  getHouseById, 
  createHouse, 
  updateHouse, 
  deleteHouse, 
  updateHouseStatus,
  getLandlordHouses
} = require('../controllers/houseController');
const { protect, admin, landlord } = require('../middlewares/auth');
const { uploadMultiple, debugUpload } = require('../middlewares/upload');

// 需要管理员权限的路由
router.route('/')
  .get(getAllHouses) // 公开获取所有房屋
  .post(protect, landlord, uploadMultiple, debugUpload, createHouse); // 房东可以创建房屋

router.route('/:id')
  .get(getHouseById) // 公开获取单个房屋
  .put(protect, landlord, uploadMultiple, debugUpload, updateHouse) // 房东可以更新房屋信息
  .delete(protect, landlord, deleteHouse); // 房东可以删除房屋

router.put('/:id/status', protect, admin, updateHouseStatus); // 管理员可以更新房屋状态

// 获取房东的房屋列表（房东）
router.get('/landlord/me', protect, landlord, getLandlordHouses);

// 测试文件上传的公开路由（用于调试）
router.post('/test-upload', uploadMultiple, debugUpload, (req, res) => {
  try {
    // 初始化照片对象
    let photos = {
      '现场照片': [],
      '房屋信息照片': [],
      '合同照片': [],
      '客户资料照片': []
    };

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
    
    // 将所有文件添加到对应字段（构建完整可访问 URL）
    allFiles.forEach(file => {
      // 获取映射后的正确字段名
      const mappedFieldName = fieldNameMap[file.fieldname] || file.fieldname || '现场照片';
      if (!photos[mappedFieldName]) {
        photos[mappedFieldName] = [];
      }
      const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
      photos[mappedFieldName].push(fileUrl);
    });

    res.json({
      success: true,
      message: '文件上传成功',
      uploadedFiles: allFiles,
      photos: photos,
      body: req.body
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '文件上传失败',
      error: error.message
    });
  }
});

module.exports = router;