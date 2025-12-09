import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { houseAPI } from '../../services/api';
import HouseForm from './HouseForm';

const HouseList = () => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingHouse, setEditingHouse] = useState(null);
  const [viewingHouse, setViewingHouse] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);

  // 加载房屋列表
  const loadHouses = async () => {
    setLoading(true);
    try {
      const response = await houseAPI.getAllHouses();
      setHouses(response.data);
    } catch (error) {
      message.error('加载房屋列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHouses();
  }, []);

  // 处理添加房屋
  const handleAddHouse = () => {
    setEditingHouse(null);
    setVisible(true);
  };

  // 处理编辑房屋
  const handleEditHouse = (house) => {
    setEditingHouse(house);
    setVisible(true);
  };

  // 处理查看房屋
  const handleViewHouse = (house) => {
    setViewingHouse(house);
    setViewModalVisible(true);
  };

  // 处理删除房屋
  const handleDeleteHouse = async (id) => {
    try {
      await houseAPI.deleteHouse(id);
      message.success('房屋信息已删除');
      loadHouses();
    } catch (error) {
      message.error('删除房屋失败');
    }
  };

  // 处理表单提交
  const handleFormSubmit = () => {
    setVisible(false);
    loadHouses();
  };

  // 状态标签映射
  const statusTag = {
    available: <Tag color="green">闲置</Tag>,
    rented: <Tag color="red">在租</Tag>
  };

  // 表格列配置
  const columns = [
    {
      title: '房屋地址',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
      width: 150
    },
    {
      title: '租赁状态',
      dataIndex: 'status',
      key: 'status',
      render: status => statusTag[status],
      width: 100
    },
    {
      title: '租客',
      dataIndex: 'tenant',
      key: 'tenant',
      render: tenant => tenant ? tenant.name : '-',
      ellipsis: true,
      width: 100
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: date => new Date(date).toLocaleString('zh-CN'),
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
            onClick={() => handleViewHouse(record)} 
            size="small"
          >
            查看
          </Button>
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEditHouse(record)} 
            size="small"
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个房屋吗？"
            onConfirm={() => handleDeleteHouse(record._id)}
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

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAddHouse} size="middle">
          添加房屋
        </Button>
      </div>
      
      <Table
        columns={columns}
        dataSource={houses}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 8 }}
        scroll={{ x: 600 }}
        size="small"
      />

      {/* 房屋表单模态框 */}
      <Modal
        title={editingHouse ? '编辑房屋' : '添加房屋'}
        visible={visible}
        footer={null}
        onCancel={() => setVisible(false)}
        width={600}
        style={{ maxWidth: '90%' }}
      >
        <HouseForm 
          house={editingHouse} 
          onSubmit={handleFormSubmit} 
          onCancel={() => setVisible(false)} 
        />
      </Modal>

      {/* 房屋详情模态框 */}
      <Modal
        title="房屋详情"
        visible={viewModalVisible}
        footer={null}
        onCancel={() => setViewModalVisible(false)}
        width={600}
        style={{ maxWidth: '90%' }}
      >
        {viewingHouse && (
          <div>
            <h3>{viewingHouse.address}</h3>
            <p>租赁状态: {statusTag[viewingHouse.status]}</p>
            <p>租客: {viewingHouse.tenant ? viewingHouse.tenant.name : '-'}</p>
            <p>租客电话: {viewingHouse.tenant ? viewingHouse.tenant.phone : '-'}</p>
            <h4>现场照片</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {viewingHouse['现场照片']?.map((photo, index) => (
                <img 
                  key={index} 
                  src={photo} 
                  alt={`现场照片 ${index + 1}`} 
                  style={{ width: '100%', maxWidth: 200, height: 150, objectFit: 'cover' }} 
                />
              ))}
            </div>
            <h4>房屋信息照片</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {viewingHouse['房屋信息照片']?.map((photo, index) => (
                <img 
                  key={index} 
                  src={photo} 
                  alt={`房屋信息照片 ${index + 1}`} 
                  style={{ width: '100%', maxWidth: 200, height: 150, objectFit: 'cover' }} 
                />
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default HouseList;