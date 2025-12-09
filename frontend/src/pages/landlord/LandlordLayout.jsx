import React, { useState } from 'react';
import { Layout, Menu, Typography, Row, Col, Button } from 'antd';
import { UserOutlined, HomeOutlined, FileTextOutlined, DollarCircleOutlined, LogoutOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

const LandlordLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  // 处理退出登录
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMenuClick = (e) => {
    const path = e.key;
    navigate(path);
  };

  const menuItems = [
    { key: '/landlord/profile', icon: <UserOutlined />, label: '个人资料' },
    { key: '/landlord/houses', icon: <HomeOutlined />, label: '我的房屋' },
    { key: '/landlord/leases', icon: <FileTextOutlined />, label: '租约管理' },
    { key: '/landlord/payments', icon: <DollarCircleOutlined />, label: '租金管理' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div style={{ height: '32px', margin: '16px', background: 'rgba(255, 255, 255, 0.2)' }} />
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 24px', background: '#fff', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
          <Row justify="space-between" align="middle" style={{ height: '100%' }}>
            <Col>
              <Title level={3} style={{ margin: 0, color: '#1890ff' }}>房东管理系统</Title>
            </Col>
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#666', fontSize: '12px', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>欢迎，{user?.name || '房东'}</span>
                <Button 
                  type="primary" 
                  danger 
                  onClick={handleLogout}
                  size="small"
                >退出登录</Button>
              </div>
            </Col>
          </Row>
        </Header>
        <Content style={{ margin: '16px' }}>
          <div style={{ padding: '16px', background: '#fff', borderRadius: '4px', minHeight: '280px' }}>
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default LandlordLayout;