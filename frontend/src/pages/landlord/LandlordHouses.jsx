import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Table, Modal, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { houseAPI } from '../../services/api';
import HouseForm from '../../components/HouseForm';

const { Title } = Typography;

const LandlordHouses = () => {
  const navigate = useNavigate();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentHouse, setCurrentHouse] = useState(null);

  // 加载房东的房屋列表
  useEffect(() => {
    fetchHouses();
  }, []);

  const fetchHouses = async () => {
    setLoading(true);
    try {
      const response = await houseAPI.getLandlordHouses();
      setHouses(response.data);
    } catch (error) {
      message.error('获取房屋列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 显示添加/编辑房屋的模态框
  const showModal = (house = null) => {
    setCurrentHouse(house);
    setIsModalVisible(true);
  };

  // 关闭模态框
  const handleCancel = () => {
    setIsModalVisible(false);
    setCurrentHouse(null);
  };

  // 提交房屋表单
  const handleSubmit = async (values) => {
    try {
      if (currentHouse) {
        await houseAPI.updateHouse(currentHouse._id, values);
        message.success('房屋信息已更新');
      } else {
        await houseAPI.createHouse(values);
        message.success('房屋信息已创建');
      }
      setIsModalVisible(false);
      setCurrentHouse(null);
      fetchHouses(); // 重新加载房屋列表
    } catch (error) {
      message.error(currentHouse ? '更新房屋信息失败' : '创建房屋信息失败');
    }
  };

  // 删除房屋
  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个房屋吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await houseAPI.deleteHouse(id);
          message.success('房屋信息已删除');
          fetchHouses(); // 重新加载房屋列表
        } catch (error) {
          message.error('删除房屋信息失败');
        }
      }
    });
  };

  // 查看房屋详情
  const handleView = (id) => {
    navigate(`/landlord/houses/${id}`);
  };

  // 表格列定义
  const columns = [
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address'
    },
    {
      title: '户型',
      dataIndex: 'type',
      key: 'type'
    },
    {
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      render: (text) => `${text} ㎡`
    },
    {
      title: '租金',
      dataIndex: 'rent',
      key: 'rent',
      render: (text) => `¥${text}/月`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (text) => text === 'available' ? '可租' : '已租'
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <div>
          <Button type="text" icon={<EyeOutlined />} onClick={() => handleView(record._id)} style={{ marginRight: 8 }}>
            查看
          </Button>
          <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ marginRight: 8 }}>
            编辑
          </Button>
          <Button type="text" icon={<DeleteOutlined />} onClick={() => handleDelete(record._id)} danger>
            删除
          </Button>
        </div>
      )
    }
  ];

  return (
    <div>
      <Card title="我的房屋">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <Title level={4} style={{ margin: 0 }}>房屋列表</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
            添加房屋
          </Button>
        </div>
        
        <Table
          columns={columns}
          dataSource={houses}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 添加/编辑房屋模态框 */}
      <Modal
        title={currentHouse ? '编辑房屋' : '添加房屋'}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={800}
      >
        <HouseForm
          house={currentHouse}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </Modal>
    </div>
  );
};

export default LandlordHouses;