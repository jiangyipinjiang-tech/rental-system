import React, { useState, useEffect } from 'react';
import { Card, Typography, Table, Tag, message, Spin } from 'antd';
import { leaseAPI } from '../../services/api';

const { Title, Paragraph } = Typography;

const LandlordLeases = () => {
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(false);

  // 从API获取合同列表
  useEffect(() => {
    const fetchLeases = async () => {
      setLoading(true);
      try {
        // 获取房东的合同列表
        const response = await leaseAPI.getLandlordLeases();
        setLeases(response.data || []);
      } catch (error) {
        message.error('获取合同列表失败');
        console.error('获取合同列表错误:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeases();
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
      title: '起租日期', 
      dataIndex: 'startDate', 
      key: 'startDate',
      render: date => date ? new Date(date).toLocaleDateString() : '-'
    },
    { 
      title: '到期日期', 
      dataIndex: 'endDate', 
      key: 'endDate',
      render: date => date ? new Date(date).toLocaleDateString() : '-'
    },
    { 
      title: '月租金', 
      dataIndex: 'monthlyRent', 
      key: 'monthlyRent',
      render: rent => rent ? `¥${rent}` : '-'
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: status => {
        const color = status === 'active' ? 'green' : status === 'expired' ? 'red' : 'orange';
        const text = status === 'active' ? '生效中' : status === 'expired' ? '已到期' : '已终止';
        return <Tag color={color}>{text}</Tag>;
      }
    },
  ];

  return (
    <div>
      <Card title="租约管理">
        <Title level={4} style={{ marginBottom: '20px' }}>租赁合同列表</Title>
        <Spin spinning={loading} tip="加载合同列表中...">
          <Table 
            dataSource={leases} 
            columns={columns} 
            rowKey="_id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: '暂无租赁合同' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default LandlordLeases;