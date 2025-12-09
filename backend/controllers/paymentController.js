const RentPayment = require('../models/RentPayment');
const LeaseContract = require('../models/LeaseContract');
const dayjs = require('dayjs');
const smsService = require('../utils/smsService');
const alipayService = require('../utils/alipayService');


// 获取所有租金支付记录
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await RentPayment.find()
      .populate('house', 'address')
      .populate('tenant', 'name phone')
      .populate('leaseContract');
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取租客的租金支付记录
exports.getTenantPayments = async (req, res) => {
  try {
    const payments = await RentPayment.find({ tenant: req.user._id })
      .populate('house', 'address')
      .populate('tenant', 'name phone')
      .populate('leaseContract');
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取房东的租金支付记录
exports.getLandlordPayments = async (req, res) => {
  try {
    // 查找房东所有的房屋
    const House = require('../models/House');
    const houses = await House.find({ landlord: req.user._id });
    const houseIds = houses.map(house => house._id);
    
    // 查找与这些房屋相关的租金支付记录
    const payments = await RentPayment.find({ house: { $in: houseIds } })
      .populate('house', 'address')
      .populate('tenant', 'name phone')
      .populate('leaseContract');
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取房屋的租金支付记录
exports.getHousePayments = async (req, res) => {
  try {
    const payments = await RentPayment.find({ house: req.params.houseId })
      .populate('house', 'address')
      .populate('tenant', 'name phone')
      .populate('leaseContract');
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 标记租金为已支付
exports.markAsPaid = async (req, res) => {
  try {
    const payment = await RentPayment.findById(req.params.id)
      .populate('tenant', 'name phone')
      .populate('house', 'address');
    if (!payment) {
      return res.status(404).json({ success: false, message: '租金支付记录不存在' });
    }

    // 更新支付状态
    payment.status = 'paid';
    payment.paymentDate = Date.now();
    await payment.save();

    // 发送支付成功通知
    await smsService.sendPaymentSuccess(
      payment.tenant,
      payment.house,
      payment
    );

    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 生成租金提醒
exports.generateReminders = async (req, res) => {
  try {
    // 获取即将到期的租金（7天内）
    const today = dayjs();
    const sevenDaysLater = today.add(7, 'day');

    const upcomingPayments = await RentPayment.find({
      status: 'pending',
      dueDate: { $gte: today.toDate(), $lte: sevenDaysLater.toDate() },
      reminderSent: false
    }).populate('tenant', 'name phone').populate('house', 'address');

    // 发送短信提醒
    const reminderResults = [];
    for (const payment of upcomingPayments) {
      const result = await smsService.sendRentReminder(
        payment.tenant,
        payment.house,
        payment
      );
      
      // 更新提醒状态
      payment.reminderSent = true;
      await payment.save();
      
      reminderResults.push({
        paymentId: payment._id,
        phone: payment.tenant.phone,
        success: result.success,
        message: result.message
      });
    }

    res.status(200).json({
      success: true,
      message: `已生成${upcomingPayments.length}条租金提醒`,
      data: upcomingPayments,
      reminderResults
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取待支付的租金
exports.getPendingPayments = async (req, res) => {
  try {
    const pendingPayments = await RentPayment.find({ status: 'pending' })
      .populate('house', 'address')
      .populate('tenant', 'name phone')
      .populate('leaseContract');
    res.status(200).json({ success: true, data: pendingPayments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 获取逾期未支付的租金
exports.getOverduePayments = async (req, res) => {
  try {
    const today = dayjs();
    const overduePayments = await RentPayment.find({
      status: 'pending',
      dueDate: { $lt: today.toDate() }
    })
      .populate('house', 'address')
      .populate('tenant', 'name phone')
      .populate('leaseContract');
    res.status(200).json({ success: true, data: overduePayments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 删除支付记录
exports.deletePayment = async (req, res) => {
  try {
    const payment = await RentPayment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: '租金支付记录不存在' });
    }
    
    await payment.deleteOne();
    res.status(200).json({ success: true, message: '租金支付记录已删除' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 发送逾期租金提醒
exports.sendOverdueReminders = async (req, res) => {
  try {
    const today = dayjs();
    
    // 获取已逾期的租金
    const overduePayments = await RentPayment.find({
      status: 'pending',
      dueDate: { $lt: today.toDate() },
      overdueReminderSent: false
    }).populate('tenant', 'name phone').populate('house', 'address');

    // 发送逾期提醒短信
    const reminderResults = [];
    for (const payment of overduePayments) {
      const result = await smsService.sendOverdueReminder(
        payment.tenant,
        payment.house,
        payment
      );
      
      // 更新逾期提醒状态
      payment.overdueReminderSent = true;
      await payment.save();
      
      reminderResults.push({
        paymentId: payment._id,
        phone: payment.tenant.phone,
        success: result.success,
        message: result.message
      });
    }

    res.status(200).json({
      success: true,
      message: `已发送${overduePayments.length}条逾期租金提醒`,
      data: overduePayments,
      reminderResults
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 生成支付宝支付链接
exports.createAlipayPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    
    // 获取支付记录
    const payment = await RentPayment.findById(paymentId)
      .populate('tenant', 'name')
      .populate('house', 'address');
    
    if (!payment) {
      return res.status(404).json({ success: false, message: '租金支付记录不存在' });
    }
    
    if (payment.status === 'paid') {
      return res.status(400).json({ success: false, message: '该租金已支付' });
    }
    
    // 生成支付宝支付订单
    const paymentInfo = {
      amount: payment.amount,
      orderTitle: `支付租金 - ${payment.house.address}`,
      outTradeNo: payment._id
    };
    
    const alipayResult = await alipayService.createPayment(paymentInfo);
    
    if (!alipayResult.success) {
      return res.status(500).json({ success: false, message: '生成支付链接失败' });
    }
    
    // 更新支付记录的支付宝交易号
    payment.alipayTradeNo = alipayResult.data.outTradeNo;
    await payment.save();
    
    res.status(200).json({
      success: true,
      data: {
        paymentUrl: alipayResult.data.paymentUrl,
        outTradeNo: alipayResult.data.outTradeNo
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 处理支付宝支付回调
exports.handleAlipayNotify = async (req, res) => {
  try {
    // 处理支付宝回调参数
    const notifyResult = await alipayService.handleNotify(req.body);
    
    if (!notifyResult.success) {
      return res.send('fail');
    }
    
    // 更新支付记录
    const payment = await RentPayment.findById(notifyResult.data.outTradeNo);
    
    if (payment) {
      payment.status = notifyResult.data.paymentStatus === 'paid' ? 'paid' : 'pending';
      payment.paymentDate = notifyResult.data.paymentTime;
      payment.alipayTradeNo = notifyResult.data.alipayTradeNo;
      payment.alipayPaymentTime = notifyResult.data.paymentTime;
      payment.alipayPaymentStatus = notifyResult.data.paymentStatus;
      payment.paymentMethod = 'alipay';
      
      await payment.save();
      
      // 发送支付成功通知
      if (notifyResult.data.paymentStatus === 'paid') {
        const populatedPayment = await RentPayment.findById(payment._id)
          .populate('tenant', 'name phone')
          .populate('house', 'address');
        
        await smsService.sendPaymentSuccess(
          populatedPayment.tenant,
          populatedPayment.house,
          populatedPayment
        );
      }
    }
    
    res.send('success');
  } catch (error) {
    console.error('处理支付宝回调失败:', error);
    res.send('fail');
  }
};

// 模拟支付宝支付成功
exports.simulateAlipayPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;
    
    // 获取支付记录
    const payment = await RentPayment.findById(paymentId);
    
    if (!payment) {
      return res.status(404).json({ success: false, message: '租金支付记录不存在' });
    }
    
    // 模拟支付成功
    const simulateResult = await alipayService.simulatePaymentSuccess(payment._id);
    
    if (!simulateResult.success) {
      return res.status(500).json({ success: false, message: '模拟支付失败' });
    }
    
    // 更新支付记录
    payment.status = 'paid';
    payment.paymentDate = simulateResult.data.paymentTime;
    payment.alipayTradeNo = simulateResult.data.alipayTradeNo;
    payment.alipayPaymentTime = simulateResult.data.paymentTime;
    payment.alipayPaymentStatus = 'paid';
    payment.paymentMethod = 'alipay';
    
    await payment.save();
    
    // 发送支付成功通知
    const populatedPayment = await RentPayment.findById(payment._id)
      .populate('tenant', 'name phone')
      .populate('house', 'address');
    
    await smsService.sendPaymentSuccess(
      populatedPayment.tenant,
      populatedPayment.house,
      populatedPayment
    );
    
    res.status(200).json({
      success: true,
      message: '支付成功',
      data: populatedPayment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};