const express = require('express');
const router = express.Router();
const { 
  getAllPayments, 
  getTenantPayments, 
  getLandlordPayments,
  getHousePayments, 
  markAsPaid, 
  generateReminders, 
  getPendingPayments, 
  getOverduePayments,
  sendOverdueReminders,
  deletePayment,
  createAlipayPayment,
  handleAlipayNotify,
  simulateAlipayPayment
} = require('../controllers/paymentController');
const { protect, admin } = require('../middlewares/auth');

// 管理员路由
router.route('/')
  .get(protect, admin, getAllPayments); // 管理员可以查看所有租金支付记录

router.route('/pending')
  .get(protect, admin, getPendingPayments); // 管理员可以查看待支付租金

router.route('/overdue')
  .get(protect, admin, getOverduePayments); // 管理员可以查看逾期租金

router.route('/:id/paid')
  .put(protect, admin, markAsPaid); // 管理员可以标记租金为已支付

router.route('/house/:houseId')
  .get(protect, admin, getHousePayments); // 管理员可以查看房屋的租金记录

router.route('/reminders/generate')
  .post(protect, admin, generateReminders); // 管理员可以生成租金提醒

router.route('/reminders/overdue')
  .post(protect, admin, sendOverdueReminders); // 管理员可以发送逾期提醒

// 租客路由
router.route('/tenant/me')
  .get(protect, getTenantPayments); // 租客可以查看自己的租金支付记录

// 房东路由
router.route('/landlord/me')
  .get(protect, getLandlordPayments); // 房东可以查看自己的租金支付记录

// 删除支付记录（管理员权限）
router.route('/:id')
  .delete(protect, admin, deletePayment); // 管理员可以删除租金支付记录

// 支付宝支付相关路由
router.route('/alipay/create')
  .post(protect, createAlipayPayment); // 租客可以创建支付宝支付

router.route('/alipay/notify')
  .post(handleAlipayNotify); // 支付宝支付回调（公开接口）

router.route('/alipay/simulate')
  .post(protect, simulateAlipayPayment); // 模拟支付宝支付成功（用于测试）

module.exports = router;