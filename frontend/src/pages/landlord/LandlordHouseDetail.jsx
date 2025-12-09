import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, message, Modal, Image } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { houseAPI } from '../../services/api';
import HouseForm from '../../components/HouseForm';

const { Title, Paragraph } = Typography;

const LandlordHouseDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isImageModalVisible, setIsImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  // 加载房屋详情
  useEffect(() => {
    fetchHouseDetail();
  }, [id]);

  const fetchHouseDetail = async () => {
    setLoading(true);
    try {
      const response = await houseAPI.getHouseById(id);
      setHouse(response.data);
    } catch (error) {
      message.error('获取房屋详情失败');
    } finally {
      setLoading(false);
    }
  };

  // 返回房屋列表
  const handleBack = () => {
    navigate('/landlord/houses');
  };

  // 显示编辑模态框
  const handleEdit = () => {
    setIsModalVisible(true);
  };

  // 关闭编辑模态框
  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // 提交编辑表单
  const handleSubmit = async (values) => {
    try {
      await houseAPI.updateHouse(id, values);
      message.success('房屋信息已更新');
      setIsModalVisible(false);
      fetchHouseDetail(); // 重新加载房屋详情
    } catch (error) {
      message.error('更新房屋信息失败');
    }
  };

  // 显示删除确认模态框
  const handleDelete = () => {
    setIsDeleteModalVisible(true);
  };

  // 确认删除
  const confirmDelete = async () => {
    try {
      await houseAPI.deleteHouse(id);
      message.success('房屋信息已删除');
      setIsDeleteModalVisible(false);
      navigate('/landlord/houses');
    } catch (error) {
      message.error('删除房屋信息失败');
    }
  };

  // 取消删除
  const cancelDelete = () => {
    setIsDeleteModalVisible(false);
  };

  // 查看大图
  const handleViewImage = (imageUrl) => {
    setSelectedImage(imageUrl);
    setIsImageModalVisible(true);
  };

  // 关闭图片查看器
  const handleCloseImage = () => {
    setIsImageModalVisible(false);
    setSelectedImage('');
  };

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>加载中...</div>;
  }

  if (!house) {
    return <div style={{ padding: 20, textAlign: 'center' }}>房屋不存在</div>;
  }

  return (
    <div style={{ padding: 20 }}>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={handleBack}
        style={{ marginBottom: 20 }}
      >
        返回房屋列表
      </Button>

      <Card title={<Title level={4}>房屋详情</Title>} style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={handleEdit}
            style={{ marginRight: 10 }}
          >
            编辑
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleDelete}
          >
            删除
          </Button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <Title level={5}>基本信息</Title>
            <Paragraph>
              <strong>地址:</strong> {house.address}
            </Paragraph>
            <Paragraph>
              <strong>户型:</strong> {house.type}
            </Paragraph>
            <Paragraph>
              <strong>面积:</strong> {house.area} ㎡
            </Paragraph>
            <Paragraph>
              <strong>租金:</strong> ¥{house.rent}/月
            </Paragraph>
            <Paragraph>
              <strong>押金:</strong> ¥{house.deposit}
            </Paragraph>
            <Paragraph>
              <strong>朝向:</strong> {house.orientation || '-'}
            </Paragraph>
            <Paragraph>
              <strong>楼层:</strong> {house.floor}/{house.totalFloors}
            </Paragraph>
            <Paragraph>
              <strong>租赁状态:</strong> {house.status === 'available' ? '可租' : '已租'}
            </Paragraph>
            {house.tenant && (
              <>
                <Paragraph>
                  <strong>租客:</strong> {house.tenant.name}
                </Paragraph>
                <Paragraph>
                  <strong>租客电话:</strong> {house.tenant.phone}
                </Paragraph>
              </>
            )}
          </div>

          <div>
            <Title level={5}>设施</Title>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {house.facilities?.map((facility, index) => (
                <Card key={index} size="small" style={{ width: 120 }}>
                  {facility}
                </Card>
              )) || <Paragraph>无</Paragraph>}
            </div>
          </div>

          <div>
            <Title level={5}>房屋描述</Title>
            <Paragraph>{house.description || '无'}</Paragraph>
          </div>

          <div>
            <Title level={5}>现场照片</Title>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {house['现场照片']?.map((photo, index) => (
                <div
                  key={index}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleViewImage(photo)}
                >
                  <Image
                    src={photo.startsWith('http') ? photo : `http://localhost:5007${photo}`}
                    alt={`现场照片 ${index + 1}`}
                    style={{ width: 200, height: 150, objectFit: 'cover' }}
                    preview={false}
                  />
                </div>
              )) || <Paragraph>无</Paragraph>}
            </div>
          </div>

          <div>
            <Title level={5}>房屋信息照片</Title>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {house['房屋信息照片']?.map((photo, index) => (
                <div
                  key={index}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleViewImage(photo)}
                >
                  <Image
                    src={photo.startsWith('http') ? photo : `http://localhost:5007${photo}`}
                    alt={`房屋信息照片 ${index + 1}`}
                    style={{ width: 200, height: 150, objectFit: 'cover' }}
                    preview={false}
                  />
                </div>
              )) || <Paragraph>无</Paragraph>}
            </div>
          </div>

          <div>
            <Title level={5}>合同照片</Title>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {house['合同照片']?.map((photo, index) => (
                <div
                  key={index}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleViewImage(photo)}
                >
                  <Image
                    src={photo.startsWith('http') ? photo : `http://localhost:5007${photo}`}
                    alt={`合同照片 ${index + 1}`}
                    style={{ width: 200, height: 150, objectFit: 'cover' }}
                    preview={false}
                  />
                </div>
              )) || <Paragraph>无</Paragraph>}
            </div>
          </div>

          <div>
            <Title level={5}>客户资料照片</Title>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {house['客户资料照片']?.map((photo, index) => (
                <div
                  key={index}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleViewImage(photo)}
                >
                  <Image
                    src={photo.startsWith('http') ? photo : `http://localhost:5007${photo}`}
                    alt={`客户资料照片 ${index + 1}`}
                    style={{ width: 200, height: 150, objectFit: 'cover' }}
                    preview={false}
                  />
                </div>
              )) || <Paragraph>无</Paragraph>}
            </div>
          </div>
        </div>
      </Card>

      {/* 编辑房屋模态框 */}
      <Modal
        title="编辑房屋"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={800}
      >
        <HouseForm
          house={house}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </Modal>

      {/* 删除房屋确认模态框 */}
      <Modal
        title="确认删除"
        open={isDeleteModalVisible}
        onOk={confirmDelete}
        onCancel={cancelDelete}
        okText="确定"
        cancelText="取消"
        okType="danger"
      >
        <p>确定要删除这个房屋吗？此操作不可恢复。</p>
      </Modal>

      {/* 图片查看器模态框 */}
      <Modal
        open={isImageModalVisible}
        onCancel={handleCloseImage}
        footer={null}
        width={800}
        style={{ top: 20 }}
      >
        <Image
          src={selectedImage}
          alt="房屋照片"
          style={{ width: '100%', height: 'auto' }}
        />
      </Modal>
    </div>
  );
};

export default LandlordHouseDetail;