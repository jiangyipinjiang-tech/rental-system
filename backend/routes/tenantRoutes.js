const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const { getTenants, getTenantById, createTenant, updateTenant, deleteTenant } = require('../controllers/tenantController');

// 获取所有租客
router.get('/', protect, admin, getTenants);

// 获取单个租客
router.get('/:id', protect, admin, getTenantById);

// 创建租客
router.post('/', protect, admin, createTenant);

// 更新租客信息
router.put('/:id', protect, admin, updateTenant);

// 删除租客
router.delete('/:id', protect, admin, deleteTenant);

module.exports = router;
