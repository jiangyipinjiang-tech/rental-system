import React, { useState, useEffect } from 'react';
import { Card, Typography, Table, Tag, message, Spin } from 'antd';
import { paymentAPI } from '../../services/api';

const { Title, Paragraph } = Typography;

const LandlordPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  // 从API获取租金支付记录
  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      try {
        // 获取房东的租金支付记录
        const response = await paymentAPI.getLandlordPayments();
        setPayments(response.data || []);
      } catch (error) {
        message.error('获取租金支付记录失败');
        console.error('获取租金支付记录错误:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const columns = [
    { 
      title: '租户姓名', 
      dataIndex: 'tenant', 
      key: 'tenant',
      render: tenant => tenant?.name || '-'
    },
    { 
      title: '房屋地址', 
      dataIndex: 'house', 
      key: 'house',
      render: house => house?.address || '-'
    },
    { 
      title: '支付月份', 
      dataIndex: 'paymentMonth', 
      key: 'paymentMonth',
      render: month => month ? new Date(month).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit' }) : '-'
    },
    { 
      title: '金额', 
      dataIndex: 'amount', 
      key: 'amount',
      render: amount => amount ? `¥${amount}` : '-'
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
      }
    },
    { 
      title: '支付日期', 
      dataIndex: 'paidDate', 
      key: 'paidDate',
      render: date => date ? new Date(date).toLocaleString() : '-'
    },
  ];

  return (
    <div>
      <Card title="租金管理">
        <Title level={4} style={{ marginBottom: '20px' }}>租金支付记录</Title>
        <Spin spinning={loading} tip="加载租金支付记录中...">
          <Table 
            dataSource={payments} 
            columns={columns} 
            rowKey="_id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: '暂无租金支付记录' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default LandlordPayments;