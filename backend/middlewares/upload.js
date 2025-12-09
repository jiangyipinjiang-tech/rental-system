const multer = require('multer');
const path = require('path');

// 设置存储位置和文件名
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    // 确保目录存在
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// 文件过滤器，限制图片类型
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('只允许上传图片文件 (jpeg, jpg, png, gif)'));
  }
};

// 创建上传中间件
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 20 // 总文件数限制
  },
  fileFilter
});

// 多文件上传配置 - 使用any()接受所有文件字段，更灵活
const uploadMultiple = upload.any();

// 单文件上传配置
const uploadSingle = upload.single('photo');

// 添加调试中间件，查看上传的文件信息
const debugUpload = (req, res, next) => {
  console.log('===== 调试上传文件信息 =====');
  console.log('请求方法:', req.method);
  console.log('请求路径:', req.path);
  console.log('是否有文件:', !!req.files);
  if (req.files) {
    console.log('文件数量:', req.files.length);
    req.files.forEach((file, index) => {
      console.log(`文件 ${index + 1}:`, {
        fieldname: file.fieldname,
        originalname: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size,
        mimetype: file.mimetype
      });
    });
  } else {
    console.log('没有找到上传的文件');
    // 检查是否有其他形式的文件数据
    console.log('req.file:', req.file);
  }
  console.log('请求体:', JSON.stringify(req.body, null, 2));
  console.log('===========================');
  next();
};

// 导出所有中间件
module.exports = {
  upload,
  uploadMultiple,
  uploadSingle,
  debugUpload
};