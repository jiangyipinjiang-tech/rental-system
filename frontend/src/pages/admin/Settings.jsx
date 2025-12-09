import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Switch, Space, message, Divider } from 'antd';
import { userAPI } from '../../services/api';

const Settings = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // 初始化设置数据
  useEffect(() => {
    // 可以从API获取设置数据
    // loadSettings();
  }, []);

  // 处理表单提交
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      // 这里可以实现保存设置的功能
      console.log('保存设置:', values);
      message.success('设置已保存');
    } catch (error) {
      message.error('保存设置失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 修改密码
  const handleChangePassword = async (passwordValues) => {
    setLoading(true);
    try {
      // 这里可以实现修改密码的功能
      console.log('修改密码:', passwordValues);
      message.success('密码已修改');
    } catch (error) {
      message.error('修改密码失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>系统设置</h2>
      
      <Divider orientation="left">系统配置</Divider>
      <Card title="系统配置" bordered={false} style={{ marginBottom: 24 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="systemName"
            label="系统名称"
            rules={[{ required: true, message: '请输入系统名称' }]}
          >
            <Input placeholder="请输入系统名称" size="large" />
          </Form.Item>
          
          <Form.Item
            name="systemDescription"
            label="系统描述"
          >
            <Input.TextArea placeholder="请输入系统描述" rows={4} size="large" />
          </Form.Item>
          
          <Form.Item
            name="enableRegistration"
            label="允许用户注册"
            valuePropName="checked"
          >
            <Switch defaultChecked />
          </Form.Item>
          
          <Form.Item
            name="enableNotifications"
            label="启用通知功能"
            valuePropName="checked"
          >
            <Switch defaultChecked />
          </Form.Item>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large">
              保存设置
            </Button>
          </Form.Item>
        </Form>
      </Card>
      
      <Divider orientation="left">安全设置</Divider>
      <Card title="修改密码" bordered={false}>
        <Form
          layout="vertical"
          onFinish={handleChangePassword}
        >
          <Form.Item
            name="oldPassword"
            label="当前密码"
            rules={[{ required: true, message: '请输入当前密码' }]}
          >
            <Input.Password placeholder="请输入当前密码" size="large" />
          </Form.Item>
          
          <Form.Item
            name="newPassword"
            label="新密码"
            rules={[{ required: true, message: '请输入新密码' }, { min: 6, message: '密码长度不能少于6位' }]}
          >
            <Input.Password placeholder="请输入新密码" size="large" />
          </Form.Item>
          
          <Form.Item
            name="confirmPassword"
            label="确认新密码"
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请确认新密码" size="large" />
          </Form.Item>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large">
              修改密码
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Settings;