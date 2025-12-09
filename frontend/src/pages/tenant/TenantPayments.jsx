import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Space, Button, message } from 'antd';
import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined, PayCircleOutlined } from '@ant-design/icons';
import { paymentAPI } from '../../services/api';
import dayjs from 'dayjs';

const TenantPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  // 加载租金支付记录
  const loadPayments = async () => {
    setLoading(true);
    try {
      const response = await paymentAPI.getTenantPayments();
      setPayments(response?.data || []);
    } catch (error) {
      console.error('加载租金支付记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  // 格式化日期
  const formatDate = (date) => {
    return date ? dayjs(date).format('YYYY-MM-DD') : '-';
  };

  // 支付状态标签
  const paymentStatusTag = {
    paid: <Tag color="green" icon={<CheckCircleOutlined />}>已支付</Tag>,
    pending: <Tag color="orange" icon={<ClockCircleOutlined />}>待支付</Tag>,
    overdue: <Tag color="red" icon={<ClockCircleOutlined />}>已逾期</Tag>
  };

  // 处理支付宝支付
  const handleAlipayPayment = async (paymentId) => {
    try {
      const response = await paymentAPI.createAlipayPayment(paymentId);
      if (response?.data?.paymentUrl) {
        // 打开支付宝支付页面
        window.open(response.data.paymentUrl, '_blank');
      }
    } catch (error) {
      console.error('创建支付宝支付失败:', error);
      message.error('创建支付宝支付失败');
    }
  };

  // 模拟支付宝支付成功（测试用）
  const simulatePaymentSuccess = async (paymentId) => {
    try {
      await paymentAPI.simulateAlipayPayment(paymentId);
      message.success('支付成功！');
      loadPayments(); // 重新加载支付记录
    } catch (error) {
      console.error('模拟支付失败:', error);
      message.error('模拟支付失败');
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '房屋地址',
      dataIndex: 'lease',
      key: 'lease',
      render: lease => lease.house.address
    },
    {
      title: '支付月份',
      dataIndex: 'month',
      key: 'month',
      render: month => `${month.year}-${String(month.month).padStart(2, '0')}`
    },
    {
      title: '应缴金额',
      dataIndex: 'amount',
      key: 'amount',
      render: amount => `¥${amount}`
    },
    {
      title: '应缴日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: date => formatDate(date)
    },
    {
      title: '支付日期',
      dataIndex: 'paidDate',
      key: 'paidDate',
      render: date => formatDate(date)
    },
    {
      title: '支付状态',
      dataIndex: 'status',
      key: 'status',
      render: status => paymentStatusTag[status]
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          {record.status === 'pending' && (
            <>
              <Button 
                type="primary" 
                size="small" 
                icon={<PayCircleOutlined />}
                onClick={() => handleAlipayPayment(record._id)}
              >
                支付宝支付
              </Button>
              <Button 
                size="small"
                onClick={() => simulatePaymentSuccess(record._id)}
              >
                模拟支付成功
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: '20px', marginBottom: '16px' }}>租金支付记录</h1>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Table
          columns={columns}
          dataSource={payments}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 8, size: 'small' }}
          scroll={{ x: 800 }}
          size="middle"
          style={{ width: '100%' }}
        />
      </Card>
    </div>
  );
};

export default TenantPayments;