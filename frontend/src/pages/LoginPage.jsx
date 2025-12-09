import React, { useState } from 'react';
import { Form, Input, Button, Card, Select, message, Typography } from 'antd';
import { UserOutlined, LockOutlined, PhoneOutlined, MailOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;
const { Option } = Select;

const LoginPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('login'); // login或register
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // 处理登录
  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const result = await login(values.identifier, values.password);
      if (result.success) {
        message.success('登录成功');
        // 根据用户角色跳转到不同页面
        if (result.data.role === 'admin') {
          navigate('/admin');
        } else if (result.data.role === 'tenant') {
          navigate('/tenant/profile');
        } else if (result.data.role === 'landlord') {
          navigate('/landlord/profile');
        }
      } else {
        message.error(result.message);
      }
    } catch (error) {
      message.error('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理注册
  const handleRegister = async (values) => {
    setLoading(true);
    try {
      const result = await register(values);
      if (result.success) {
        message.success('注册成功，请登录');
        setMode('login');
        form.setFieldsValue({ identifier: values.phone }); // 设置为identifier字段，支持手机号登录
      } else {
        message.error(result.message);
      }
    } catch (error) {
      message.error('注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      background: '#f0f2f5' 
    }}>
      <Card style={{ width: 400, padding: '20px' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '24px' }}>
          房屋租赁系统
        </Title>
        
        <div style={{ 
          display: 'flex', 
          marginBottom: '20px', 
          borderBottom: '1px solid #e8e8e8' 
        }}>
          <Button 
            type={mode === 'login' ? 'primary' : 'default'}
            onClick={() => setMode('login')}
            style={{ flex: 1, marginRight: '8px' }}
          >
            登录
          </Button>
          <Button 
            type={mode === 'register' ? 'primary' : 'default'}
            onClick={() => setMode('register')}
            style={{ flex: 1, marginLeft: '8px' }}
          >
            注册
          </Button>
        </div>

        {mode === 'login' ? (
          <Form
            form={form}
            onFinish={handleLogin}
            layout="vertical"
          >
            <Form.Item
              name="identifier"
              label="手机号"
              rules={[{ required: true, message: '请输入手机号' }, { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }]}
            >
              <Input prefix={<PhoneOutlined />} placeholder="请输入手机号" />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码长度不能少于6位' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                登录
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <Form
            form={form}
            onFinish={handleRegister}
            layout="vertical"
          >
            <Form.Item
              name="name"
              label="姓名"
              rules={[{ required: true, message: '请输入姓名' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="请输入姓名" />
            </Form.Item>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效的邮箱地址' }]}
            >
              <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码长度不能少于6位' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
            </Form.Item>

            <Form.Item
              name="role"
              label="用户类型"
              rules={[{ required: true, message: '请选择用户类型' }]}
            >
              <Select placeholder="请选择用户类型">
                <Option value="tenant">租客</Option>
                <Option value="landlord">房东</Option>
                <Option value="admin">管理员</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="phone"
              label="手机号"
              rules={[{ required: true, message: '请输入手机号' }]}
            >
              <Input placeholder="请输入手机号" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                注册
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
    </div>
  );
};

export default LoginPage;