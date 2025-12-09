import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Space, Button, Modal } from 'antd';
import { EyeOutlined, CalendarOutlined } from '@ant-design/icons';
import { leaseAPI } from '../../services/api';
import dayjs from 'dayjs';

const TenantLeases = () => {
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLease, setSelectedLease] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // 加载租赁合同
  const loadLeases = async () => {
    setLoading(true);
    try {
      const response = await leaseAPI.getTenantLeases();
      setLeases(response?.data || []);
    } catch (error) {
      console.error('加载租赁合同失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeases();
  }, []);

  // 查看合同详情
  const handleViewLease = (lease) => {
    setSelectedLease(lease);
    setModalVisible(true);
  };

  // 格式化日期
  const formatDate = (date) => {
    return date ? dayjs(date).format('YYYY-MM-DD') : '-';
  };

  // 计算剩余天数
  const getRemainingDays = (endDate) => {
    if (!endDate) return 0;
    const days = dayjs(endDate).diff(dayjs(), 'day');
    return days > 0 ? days : 0;
  };

  // 表格列配置
  const columns = [
    {
      title: '房屋地址',
      dataIndex: 'house',
      key: 'house',
      render: house => house.address
    },
    {
      title: '起租日',
      dataIndex: 'startDate',
      key: 'startDate',
      render: date => formatDate(date)
    },
    {
      title: '到期日',
      dataIndex: 'endDate',
      key: 'endDate',
      render: date => (
        <div>
          <div>{formatDate(date)}</div>
          <Tag color={getRemainingDays(date) < 30 ? 'warning' : 'green'}>
            剩余 {getRemainingDays(date)} 天
          </Tag>
        </div>
      )
    },
    {
      title: '收租日',
      dataIndex: 'rentDay',
      key: 'rentDay',
      render: rentDay => `每月 ${rentDay} 日`
    },
    {
      title: '月租金',
      dataIndex: 'monthlyRent',
      key: 'monthlyRent',
      render: rent => `¥${rent}`
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="primary" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewLease(record)} 
            size="small"
          >
            查看详情
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div>
      <h1>我的租赁合同</h1>
      <Card bordered={false} style={{ marginBottom: 24 }}>
        <Table
          columns={columns}
          dataSource={leases}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 800 }}
        />
      </Card>

      {/* 合同详情模态框 */}
      <Modal
        title="合同详情"
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedLease && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <h3>{selectedLease.house.address}</h3>
            </div>
            
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <strong>租客姓名:</strong> {selectedLease.tenant.name}
              </div>
              <div>
                <strong>身份证号码:</strong> {selectedLease.tenant.idCard}
              </div>
              <div>
                <strong>联系电话:</strong> {selectedLease.tenant.phone}
              </div>
              <div>
                <strong>微信号:</strong> {selectedLease.tenant.wechat || '-'}
              </div>
              <div>
                <strong>起租日期:</strong> {formatDate(selectedLease.startDate)}
              </div>
              <div>
                <strong>到期日期:</strong> {formatDate(selectedLease.endDate)} 
                <Tag color={getRemainingDays(selectedLease.endDate) < 30 ? 'warning' : 'green'}>
                  剩余 {getRemainingDays(selectedLease.endDate)} 天
                </Tag>
              </div>
              <div>
                <strong>收租日:</strong> 每月 {selectedLease.rentDay} 日
              </div>
              <div>
                <strong>月租金:</strong> ¥{selectedLease.monthlyRent}
              </div>
              <div>
                <strong>押金:</strong> ¥{selectedLease.deposit}
              </div>
              <div>
                <strong>合同状态:</strong> 
                <Tag color={selectedLease.status === 'active' ? 'green' : 'red'}>
                  {selectedLease.status === 'active' ? '生效中' : '已过期'}
                </Tag>
              </div>
            </Space>

            {selectedLease.contractPhoto && (
              <div style={{ marginTop: 24 }}>
                <h4>合同照片</h4>
                <img 
                  src={selectedLease.contractPhoto} 
                  alt="合同照片" 
                  style={{ maxWidth: '100%', maxHeight: 500 }} 
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TenantLeases;