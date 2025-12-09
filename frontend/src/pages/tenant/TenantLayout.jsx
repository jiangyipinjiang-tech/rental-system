import React, { useState } from 'react';
import { Layout, Menu, Button, Drawer } from 'antd';
import { 
  UserOutlined, 
  FileTextOutlined, 
  DollarOutlined,
  MenuOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Header, Sider, Content } = Layout;

const TenantLayout = ({ children }) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);

  // 根据路径名获取当前选中的菜单项
  const getSelectedKey = () => {
    if (pathname.startsWith('/tenant/houses')) return '0';
    if (pathname === '/tenant/profile') return '1';
    if (pathname.startsWith('/tenant/leases')) return '2';
    if (pathname.startsWith('/tenant/payments')) return '3';
    return '0';
  };

  // 导航菜单配置
  const menuItems = [
    {
      key: '0',
      icon: <HomeOutlined />,
      label: <Link to="/tenant/houses">浏览房源</Link>
    },
    {
      key: '1',
      icon: <UserOutlined />,
      label: <Link to="/tenant/profile">个人信息</Link>
    },
    {
      key: '2',
      icon: <FileTextOutlined />,
      label: <Link to="/tenant/leases">租赁合同</Link>
    },
    {
      key: '3',
      icon: <DollarOutlined />,
      label: <Link to="/tenant/payments">租金记录</Link>
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        background: '#fff',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
      }}>
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={() => setMobileMenuVisible(true)}
          style={{ fontSize: '20px', width: 32, height: 32 }}
        />
        <div style={{ fontSize: '14px', fontWeight: 'bold', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>租客中心</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '12px', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>欢迎，{user?.name}</span>
          <Button type="primary" danger onClick={logout} size="small">退出登录</Button>
        </div>
      </Header>

      <Layout>
        {/* 侧边栏 - 仅在大屏幕显示 */}
        <Sider
          breakpoint="lg"
          collapsedWidth="0"
          onCollapse={() => {}}
          className="tenant-sider"
        >
          <div className="logo" style={{ 
            height: 32, 
            margin: 16, 
            background: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 4,
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '14px'
          }}>
            租客中心
          </div>
          <Menu
            theme="dark"
            selectedKeys={[getSelectedKey()]}
            mode="inline"
            items={menuItems}
          />
        </Sider>

        {/* 主内容区域 */}
        <Content style={{ margin: '8px', padding: 16, background: '#fff', minHeight: 280, borderRadius: '4px' }}>
          {children}
        </Content>
      </Layout>

      {/* 移动端菜单抽屉 */}
      <Drawer
        title="租客菜单"
        placement="left"
        onClose={() => setMobileMenuVisible(false)}
        open={mobileMenuVisible}
        width={256}
        bodyStyle={{ padding: 0 }}
      >
        <Menu
          theme="dark"
          selectedKeys={[getSelectedKey()]}
          mode="inline"
          items={menuItems}
          onClick={() => setMobileMenuVisible(false)}
        />
      </Drawer>
    </Layout>
  );
};

export default TenantLayout;