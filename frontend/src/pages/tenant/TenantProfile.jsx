import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Upload, message, Card } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { userAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const TenantProfile = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [contractPhotos, setContractPhotos] = useState([]);
  const { user, updateUserInfo } = useAuth();

  // 初始化表单数据
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name,
        idCard: user.idCard || '',
        phone: user.phone,
        wechat: user.wechat || ''
      });
      setContractPhotos(user.contractPhotos || []);
    }
  }, [user, form]);

  // 处理照片上传
  const handlePhotoUpload = async (file) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('contractPhotos', file);
      
      // 调用上传API
      const response = await userAPI.uploadContractPhoto(formData);
      const newPhoto = response.url;
      
      setContractPhotos(prev => [...prev, newPhoto]);
      message.success('照片上传成功');
      return false; // 阻止自动上传，通过表单提交
    } catch (error) {
      message.error('照片上传失败');
      console.error('照片上传错误:', error);
      return false;
    } finally {
      setUploading(false);
    }
  };

  // 处理表单提交
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const updateData = {
        ...values,
        contractPhotos
      };
      
      const updatedUser = await userAPI.updateUser(updateData);
      
      if (updatedUser.success) {
        updateUserInfo(updatedUser.data);
        message.success('个人信息更新成功');
      } else {
        message.error(updatedUser.message || '个人信息更新失败');
      }
    } catch (error) {
      message.error('个人信息更新失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>个人信息</h1>
      <Card bordered={false} className="tenant-profile-card" style={{ marginBottom: 24 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={user}
        >
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>

          <Form.Item
            name="idCard"
            label="身份证号码"
            rules={[{ required: true, message: '请输入身份证号码' }]}
          >
            <Input placeholder="请输入身份证号码" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[{ required: true, message: '请输入手机号' }]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            name="wechat"
            label="微信号"
          >
            <Input placeholder="请输入微信号" />
          </Form.Item>



          <Form.Item
            label="合同照片"
            rules={[{ required: true, message: '请上传合同照片' }]}
          >
            <Upload
              beforeUpload={handlePhotoUpload}
              fileList={contractPhotos.map(photo => ({
                uid: photo,
                name: `合同照片${contractPhotos.indexOf(photo) + 1}`,
                status: 'done',
                url: photo
              }))}
              listType="picture-card"
              disabled={uploading}
              onRemove={(file) => {
                setContractPhotos(prev => prev.filter(photo => photo !== file.uid));
                return true;
              }}
              className="tenant-profile-upload"
            >
              {contractPhotos.length < 5 && !uploading && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传</div>
                </div>
              )}
            </Upload>
            <p style={{ marginTop: 16, color: '#999' }}>最多上传5张合同照片</p>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存更新
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default TenantProfile;