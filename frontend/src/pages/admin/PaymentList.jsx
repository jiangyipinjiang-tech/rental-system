import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, message, Popconfirm, Modal, Input } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { paymentAPI } from '../../services/api';

const PaymentList = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 获取支付记录列表
  const loadPayments = async () => {
    setLoading(true);
    try {
      const response = await paymentAPI.getAllPayments();
      setPayments(response?.data || []);
    } catch (error) {
      message.error('获取支付记录列表失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  // 处理删除支付记录
  const handleDeletePayment = async (id) => {
    try {
      await paymentAPI.deletePayment(id);
      message.success('支付记录已删除');
      loadPayments();
    } catch (error) {
      message.error('删除支付记录失败');
      console.error(error);
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '合同编号',
      dataIndex: 'leaseContract',
      key: 'leaseContract',
      render: lease => lease?.contractNumber || '-',
      ellipsis: true,
      width: 120
    },
    {
      title: '租客',
      dataIndex: 'tenant',
      key: 'tenant',
      render: tenant => tenant?.name || '-',
      ellipsis: true,
      width: 100
    },
    {
      title: '房屋',
      dataIndex: 'house',
      key: 'house',
      render: house => house?.address || '-',
      ellipsis: true,
      width: 150
    },
    {
      title: '支付月份',
      dataIndex: 'paymentMonth',
      key: 'paymentMonth',
      render: month => month ? new Date(month).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit' }) : '-',
      ellipsis: true,
      width: 120
    },
    {
      title: '支付金额',
      dataIndex: 'amount',
      key: 'amount',
      render: amount => amount ? `¥${amount}` : '-',
      width: 100
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: method => method || '-',
      ellipsis: true,
      width: 120
    },
    {
      title: '支付状态',
      dataIndex: 'status',
      key: 'status',
      render: status => {
        let color = 'red';
        let text = '未支付';
        if (status === 'paid') {
          color = 'green';
          text = '已支付';
        } else if (status === 'pending') {
          color = 'orange';
          text = '待支付';
        } else if (status === 'overdue') {
          color = 'red';
          text = '已逾期';
        }
        return <Tag color={color}>{text}</Tag>;
      },
      width: 100
    },
    {
      title: '支付日期',
      dataIndex: 'paidDate',
      key: 'paidDate',
      render: date => date ? new Date(date).toLocaleString() : '-',
      ellipsis: true,
      width: 150
    },
    {
      title: '支付宝交易号',
      dataIndex: 'alipayTradeNo',
      key: 'alipayTradeNo',
      render: tradeNo => tradeNo || '-',
      ellipsis: true,
      width: 200
    },
    {
      title: '支付宝支付时间',
      dataIndex: 'alipayPaymentTime',
      key: 'alipayPaymentTime',
      render: time => time ? new Date(time).toLocaleString() : '-',
      ellipsis: true,
      width: 150
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="primary" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewPayment(record)} 
            size="small"
          >
            查看
          </Button>
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEditPayment(record)} 
            size="small"
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个支付记录吗？"
            onConfirm={() => handleDeletePayment(record._id)}
            okText="确定"
            cancelText="取消"
          >
            <Button 
              danger 
              icon={<DeleteOutlined />} 
              size="small"
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // 处理查看支付记录
  const handleViewPayment = (payment) => {
    // 这里可以实现查看支付记录详情的功能
    console.log('查看支付记录:', payment);
  };

  // 处理编辑支付记录
  const handleEditPayment = (payment) => {
    // 这里可以实现编辑支付记录的功能
    console.log('编辑支付记录:', payment);
  };

  // 处理添加支付记录
  const handleAddPayment = () => {
    // 这里可以实现添加支付记录的功能
    console.log('添加支付记录');
  };

  // 过滤支付记录
  const filteredPayments = payments.filter(payment => {
    if (!searchText) return true;
    
    const searchLower = searchText.toLowerCase();
    return (
      (payment.tenant?.name?.toLowerCase().includes(searchLower) || '') ||
      (payment.house?.address?.toLowerCase().includes(searchLower) || '') ||
      (payment.leaseContract?.contractNumber?.toLowerCase().includes(searchLower) || '')
    );
  });

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>租金管理</h2>
        <Space size="middle">
          <Input
            placeholder="搜索租客姓名、房屋地址或合同编号"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            size="middle"
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddPayment} size="middle">
            记录新支付
          </Button>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={filteredPayments}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 900 }}
        size="small"
      />
    </div>
  );
};

export default PaymentList;