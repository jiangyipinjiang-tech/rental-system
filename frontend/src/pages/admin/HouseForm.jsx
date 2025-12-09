import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Upload, message, Space } from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { houseAPI } from '../../services/api';

const { Option } = Select;

const HouseForm = ({ house, onSubmit, onCancel }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState({
    '现场照片': [],
    '房屋信息照片': [],
    '合同照片': [],
    '客户资料照片': []
  });

  // 初始化表单数据
  useEffect(() => {
    if (house) {
      form.setFieldsValue({
        address: house.address,
        status: house.status,
        tenant: house.tenant?._id || null
      });
      // 初始化已上传的照片
      setUploadedPhotos({
        '现场照片': house['现场照片'] || [],
        '房屋信息照片': house['房屋信息照片'] || [],
        '合同照片': house['合同照片'] || [],
        '客户资料照片': house['客户资料照片'] || []
      });
    } else {
      form.resetFields();
      setUploadedPhotos({
        '现场照片': [],
        '房屋信息照片': [],
        '合同照片': [],
        '客户资料照片': []
      });
    }
  }, [house, form]);

  // 处理照片上传变化
  const handlePhotoChange = (fileList, type) => {
    // 获取已上传的照片URL和新上传的文件
    const urls = fileList
      .filter(item => item.response?.data) // 已上传成功的文件
      .map(item => item.response.data.url);
    
    // 更新照片列表
    setUploadedPhotos(prev => ({
      ...prev,
      [type]: urls
    }));
    
    return fileList;
  };

  // 处理表单提交
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      // 创建FormData对象
      const formData = new FormData();
      
      // 添加表单字段
      formData.append('address', values.address);
      formData.append('status', values.status);
      if (values.tenant) {
        formData.append('tenant', values.tenant);
      }
      
      // 添加已有的照片路径
      Object.keys(uploadedPhotos).forEach(type => {
        uploadedPhotos[type].forEach(path => {
          formData.append(`${type}[]`, path);
        });
      });

      if (house) {
        // 更新房屋信息
        await houseAPI.updateHouse(house._id, formData);
        message.success('房屋信息已更新');
      } else {
        // 创建新房屋
        await houseAPI.createHouse(formData);
        message.success('房屋信息已创建');
      }
      
      onSubmit();
    } catch (error) {
      message.error(house ? '更新房屋信息失败' : '创建房屋信息失败');
    } finally {
      setLoading(false);
    }
  };

  // 照片上传组件
  const renderPhotoUpload = (type, label) => (
    <Upload
      name={type}
      multiple
      listType="picture-card"
      accept="image/*"
      beforeUpload={() => false} // 阻止自动上传，通过表单提交时一起上传
      onChange={(info) => handlePhotoChange(info.fileList, type)}
      fileList={uploadedPhotos[type].map(path => ({
        uid: path, 
        name: path.split('/').pop(), 
        status: 'done', 
        url: path 
      }))}
    >
      <div>
        <PlusOutlined />
        <div style={{ marginTop: 8 }}>{label}</div>
      </div>
    </Upload>
  );

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      style={{ maxHeight: '60vh', overflowY: 'auto' }}
    >
      <Form.Item
        name="address"
        label="房屋地址"
        rules={[{ required: true, message: '请输入房屋地址' }]}
      >
        <Input placeholder="请输入房屋详细地址" size="middle" />
      </Form.Item>

      <Form.Item
        name="status"
        label="租赁状态"
        rules={[{ required: true, message: '请选择租赁状态' }]}
      >
        <Select placeholder="请选择租赁状态" size="middle">
          <Option value="available">闲置</Option>
          <Option value="rented">在租</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="tenant"
        label="租客"
      >
        <Select placeholder="请选择租客（可选）" size="middle">
          {/* 这里可以动态加载租客列表 */}
        </Select>
      </Form.Item>

      <Form.Item label="现场照片">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {renderPhotoUpload('现场照片', '上传')}
        </div>
      </Form.Item>

      <Form.Item label="房屋信息照片">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {renderPhotoUpload('房屋信息照片', '上传')}
        </div>
      </Form.Item>

      <Form.Item label="合同照片">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {renderPhotoUpload('合同照片', '上传')}
        </div>
      </Form.Item>

      <Form.Item label="客户资料照片">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {renderPhotoUpload('客户资料照片', '上传')}
        </div>
      </Form.Item>

      <Form.Item>
        <Space size="middle">
          <Button type="primary" htmlType="submit" loading={loading} size="middle">
            {house ? '更新' : '创建'}
          </Button>
          <Button onClick={onCancel} size="middle">取消</Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default HouseForm;