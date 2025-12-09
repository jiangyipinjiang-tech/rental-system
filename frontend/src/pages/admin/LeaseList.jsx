import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, message, Popconfirm } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { leaseAPI } from '../../services/api';

const LeaseList = () => {
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(false);

  // 获取合同列表
  const loadLeases = async () => {
    setLoading(true);
    try {
      const response = await leaseAPI.getAllLeases();
      setLeases(response?.data || []);
    } catch (error) {
      message.error('获取合同列表失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeases();
  }, []);

  // 处理删除合同
  const handleDeleteLease = async (id) => {
    try {
      await leaseAPI.deleteLease(id);
      message.success('合同已删除');
      loadLeases();
    } catch (error) {
      message.error('删除合同失败');
      console.error(error);
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '合同编号',
      dataIndex: 'contractNumber',
      key: 'contractNumber',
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
      title: '起租日期',
      dataIndex: 'startDate',
      key: 'startDate',
      render: date => date ? new Date(date).toLocaleDateString() : '-',
      ellipsis: true,
      width: 120
    },
    {
      title: '到期日期',
      dataIndex: 'endDate',
      key: 'endDate',
      render: date => date ? new Date(date).toLocaleDateString() : '-',
      ellipsis: true,
      width: 120
    },
    {
      title: '月租金',
      dataIndex: 'monthlyRent',
      key: 'monthlyRent',
      render: rent => rent ? `¥${rent}` : '-',
      width: 100
    },
    {
      title: '押金',
      dataIndex: 'deposit',
      key: 'deposit',
      render: deposit => deposit ? `¥${deposit}` : '-',
      width: 100
    },
    {
      title: '合同状态',
      dataIndex: 'status',
      key: 'status',
      render: status => {
        const color = status === 'active' ? 'green' : status === 'expired' ? 'red' : 'orange';
        const text = status === 'active' ? '生效中' : status === 'expired' ? '已到期' : '已终止';
        return <Tag color={color}>{text}</Tag>;
      },
      width: 100
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="primary" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewLease(record)} 
            size="small"
          >
            查看
          </Button>
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEditLease(record)} 
            size="small"
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个合同吗？"
            onConfirm={() => handleDeleteLease(record._id)}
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

  // 处理查看合同
  const handleViewLease = (lease) => {
    // 这里可以实现查看合同详情的功能
    console.log('查看合同:', lease);
  };

  // 处理编辑合同
  const handleEditLease = (lease) => {
    // 这里可以实现编辑合同的功能
    console.log('编辑合同:', lease);
  };

  // 处理添加合同
  const handleAddLease = () => {
    // 这里可以实现添加合同的功能
    console.log('添加合同');
  };

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>合同管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAddLease} size="middle">
          签订新合同
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={leases}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 800 }}
        size="small"
      />
    </div>
  );
};

export default LeaseList;