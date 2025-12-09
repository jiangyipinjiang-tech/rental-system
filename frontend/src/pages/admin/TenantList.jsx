import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, message, Popconfirm } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { tenantAPI } from '../../services/api';

const TenantList = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);

  // 获取租客列表
  const loadTenants = async () => {
    setLoading(true);
    try {
      const response = await tenantAPI.getTenants();
      // 确保数据格式正确
      setTenants(response.data || []);
    } catch (error) {
      message.error('获取租客列表失败');
      console.error('获取租客列表错误:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTenants();
  }, []);

  // 处理删除租客
  const handleDeleteTenant = async (id) => {
    try {
      await tenantAPI.deleteTenant(id);
      message.success('租客已删除');
      loadTenants();
    } catch (error) {
      message.error('删除租客失败');
      console.error(error);
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      width: 100
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      ellipsis: true,
      width: 120
    },
    {
      title: '身份证号',
      dataIndex: 'idCard',
      key: 'idCard',
      ellipsis: true,
      width: 160
    },
    {
      title: '当前状态',
      dataIndex: 'currentStatus',
      key: 'currentStatus',
      render: status => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '已退租'}
        </Tag>
      ),
      width: 100
    },
    {
      title: '入住日期',
      dataIndex: 'moveInDate',
      key: 'moveInDate',
      render: date => date ? new Date(date).toLocaleDateString() : '-',
      ellipsis: true,
      width: 120
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: date => new Date(date).toLocaleString(),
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
            onClick={() => handleViewTenant(record)} 
            size="small"
          >
            查看
          </Button>
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEditTenant(record)} 
            size="small"
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个租客吗？"
            onConfirm={() => handleDeleteTenant(record._id)}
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

  // 处理查看租客
  const handleViewTenant = (tenant) => {
    // 这里可以实现查看租客详情的功能
    console.log('查看租客:', tenant);
  };

  // 处理编辑租客
  const handleEditTenant = (tenant) => {
    // 这里可以实现编辑租客的功能
    console.log('编辑租客:', tenant);
  };

  return (
    <div>
      <h2>租客管理</h2>
      <Table
        columns={columns}
        dataSource={tenants}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 700 }}
        size="small"
      />
    </div>
  );
};

export default TenantList;