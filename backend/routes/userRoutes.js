const express = require('express');
const router = express.Router();
const { register, login, getMe, updateUser, uploadContractPhoto } = require('../controllers/userController');
const { protect } = require('../middlewares/auth');
const { uploadMultiple, debugUpload } = require('../middlewares/upload');

// 公共路由
router.post('/register', register);
router.post('/login', login);

// 需要认证的路由
router.get('/me', protect, getMe);
router.put('/update', protect, updateUser);
// 将上传中间件放在 protect 之前，确保 multer 在任何解析中间件之前处理 multipart/form-data
router.post('/upload-contract-photo', uploadMultiple, protect, debugUpload, uploadContractPhoto);

module.exports = router;