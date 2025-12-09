import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Upload, message, Card, Row, Col } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import { userAPI } from '../../services/api';

const LandlordProfile = () => {
  const [form] = Form.useForm();
  const { user, updateUserInfo: updateContextUser } = useAuth();
  const [loading, setLoading] = useState(false);

  // 初始化表单数据
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name,
        phone: user.phone,
        idCard: user.idCard,
        email: user.email,
      });
    }
  }, [user, form]);

  // 处理表单提交
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const response = await userAPI.updateUser(values);
      updateContextUser(response.data);
      message.success('个人信息更新成功');
    } catch (error) {
      message.error('更新失败，请重试');
      console.error('更新个人信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Card title="个人资料" bordered={false} style={{ width: '100%' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={user}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="姓名"
                name="name"
                rules={[{ required: true, message: '请输入姓名' }]}
              >
                <Input placeholder="请输入姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="手机号"
                name="phone"
                rules={[{ required: true, message: '请输入手机号' }]}
              >
                <Input placeholder="请输入手机号" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="身份证号"
                name="idCard"
                rules={[{ required: true, message: '请输入身份证号' }]}
              >
                <Input placeholder="请输入身份证号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="邮箱"
                name="email"
                rules={[{ required: true, message: '请输入邮箱', type: 'email' }]}
              >
                <Input placeholder="请输入邮箱" disabled />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存信息
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default LandlordProfile;