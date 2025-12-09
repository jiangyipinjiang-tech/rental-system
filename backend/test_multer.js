const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 创建测试图片
function createTestImage() {
  const width = 100;
  const height = 100;
  let pixelData = '';
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // 创建简单的渐变色
      const r = Math.floor((x / width) * 255);
      const g = Math.floor((y / height) * 255);
      const b = 128;
      pixelData += String.fromCharCode(r) + String.fromCharCode(g) + String.fromCharCode(b);
    }
  }
  
  // 创建PBM文件头
  const header = `P6\n${width} ${height}\n255\n`;
  return Buffer.concat([Buffer.from(header), Buffer.from(pixelData)]);
}

// 测试multer存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/';
    console.log('存储目标路径:', uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const filename = `${Date.now()}-${file.originalname}`;
    console.log('生成文件名:', filename);
    cb(null, filename);
  }
});

const upload = multer({ storage });

// 测试文件上传处理函数
function testUploadHandling() {
  console.log('开始测试文件上传处理...');
  
  // 模拟文件对象
  const testFile = {
    fieldname: 'mainPhoto',
    originalname: 'test_photo.jpg',
    mimetype: 'image/jpeg',
    buffer: createTestImage()
  };
  
  // 使用multer的存储引擎直接测试
  upload.storage._handleFile({}, testFile, (err, info) => {
    if (err) {
      console.error('文件处理失败:', err);
      process.exit(1);
    } else {
      console.log('文件处理成功!');
      console.log('存储信息:', info);
      
      // 检查文件是否存在
      const filePath = path.join('uploads', testFile.filename);
      if (fs.existsSync(filePath)) {
        console.log('文件已成功保存到:', filePath);
        console.log('文件大小:', fs.statSync(filePath).size, '字节');
        process.exit(0);
      } else {
        console.error('文件保存失败，未找到文件:', filePath);
        process.exit(1);
      }
    }
  });
}

// 运行测试
testUploadHandling();
