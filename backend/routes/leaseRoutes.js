const express = require('express');
const router = express.Router();
const { 
  getAllLeases, 
  getLeaseById, 
  getTenantLeases,
  getLandlordLeases, 
  createLease, 
  updateLease, 
  deleteLease 
} = require('../controllers/leaseController');
const { protect, admin } = require('../middlewares/auth');
const { uploadMultiple } = require('../middlewares/upload');

// 管理员路由
router.route('/')
  .get(protect, admin, getAllLeases) // 管理员可以查看所有租赁合同
  .post(protect, admin, uploadMultiple, createLease); // 管理员可以创建租赁合同

// 租客申请租赁的路由
router.post('/apply', protect, createLease); // 租客可以申请租赁

router.route('/:id')
  .get(protect, admin, getLeaseById) // 管理员可以查看单个租赁合同
  .put(protect, admin, uploadMultiple, updateLease) // 管理员可以更新租赁合同
  .delete(protect, admin, deleteLease); // 管理员可以删除租赁合同

// 租客路由
router.get('/tenant/me', protect, getTenantLeases); // 租客可以查看自己的租赁合同

// 房东路由
router.get('/landlord/me', protect, getLandlordLeases); // 房东可以查看自己的租赁合同

module.exports = router;