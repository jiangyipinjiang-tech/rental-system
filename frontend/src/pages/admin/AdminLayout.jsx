import React, { useState } from 'react';
import { Layout, Menu, Button, Drawer } from 'antd';
import { 
  HomeOutlined, 
  UserOutlined, 
  AppstoreOutlined, 
  FileTextOutlined, 
  DollarOutlined, 
  SettingOutlined,
  MenuOutlined
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Header, Sider, Content } = Layout;

const AdminLayout = ({ children }) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);

  // 根据路径名获取当前选中的菜单项
  const getSelectedKey = () => {
    if (pathname === '/admin') return '1';
    if (pathname.startsWith('/admin/houses')) return '2';
    if (pathname.startsWith('/admin/tenants')) return '3';
    if (pathname.startsWith('/admin/leases')) return '4';
    if (pathname.startsWith('/admin/payments')) return '5';
    if (pathname.startsWith('/admin/settings')) return '6';
    return '1';
  };

  // 导航菜单配置
  const menuItems = [
    {
      key: '1',
      icon: <HomeOutlined />,
      label: <Link to="/admin">首页</Link>
    },
    {
      key: '2',
      icon: <AppstoreOutlined />,
      label: <Link to="/admin/houses">房屋管理</Link>
    },
    {
      key: '3',
      icon: <UserOutlined />,
      label: <Link to="/admin/tenants">租客管理</Link>
    },
    {
      key: '4',
      icon: <FileTextOutlined />,
      label: <Link to="/admin/leases">合同管理</Link>
    },
    {
      key: '5',
      icon: <DollarOutlined />,
      label: <Link to="/admin/payments">租金管理</Link>
    },
    {
      key: '6',
      icon: <SettingOutlined />,
      label: <Link to="/admin/settings">设置</Link>
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 侧边栏 */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth="0"
        zeroWidthTriggerStyle={{ top: 64 }}
        className="admin-sider"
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
          fontWeight: 'bold'
        }}>
          {collapsed ? '房管系统' : '房屋租赁管理系统'}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[getSelectedKey()]}
          mode="inline"
          items={menuItems}
        />
      </Sider>

      <Layout>
        {/* 头部导航 */}
        <Header style={{ 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          background: '#fff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          height: 64
        }}>
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setMobileMenuVisible(true)}
            style={{ fontSize: '20px', width: 32, height: 32 }}
          />
          <div style={{ 
            fontSize: '14px', 
            fontWeight: 'bold',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '150px'
          }}>管理员控制台</div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8,
            flexWrap: 'wrap'
          }}>
            <span style={{ 
              fontSize: '12px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '80px'
            }}>欢迎，{user?.name}</span>
            <Button 
              type="primary" 
              danger 
              onClick={logout}
              size="small"
            >退出登录</Button>
          </div>
        </Header>

        {/* 主内容区域 */}
        <Content style={{ 
          margin: '8px', 
          padding: 16, 
          background: '#fff', 
          borderRadius: '4px',
          minHeight: 280
        }}>
          {children}
        </Content>
      </Layout>

      {/* 移动端菜单抽屉 */}
      <Drawer
        title="管理员菜单"
        placement="left"
        onClose={() => setMobileMenuVisible(false)}
        open={mobileMenuVisible}
        width={256}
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

export default AdminLayout;