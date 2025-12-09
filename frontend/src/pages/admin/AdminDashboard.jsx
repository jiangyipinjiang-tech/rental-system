import React, { useState, useEffect } from 'react';
import { Card, Statistic, Row, Col, Button, Space, Spin } from 'antd';
import { Link } from 'react-router-dom';
import { AppstoreOutlined, UserOutlined, DollarOutlined, FileTextOutlined } from '@ant-design/icons';
import { houseAPI, tenantAPI, paymentAPI, leaseAPI } from '../../services/api';
import { message } from 'antd';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalHouses: 0,
    availableHouses: 0,
    rentedHouses: 0,
    totalTenants: 0,
    pendingPayments: 0,
    totalLeases: 0
  });
  const [loading, setLoading] = useState(true);

  // 从API获取统计数据
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        // 并行获取所有数据
        const [housesData, tenantsData, paymentsData, leasesData] = await Promise.all([
          houseAPI.getAllHouses(),
          tenantAPI.getTenants(),
          paymentAPI.getPendingPayments(),
          leaseAPI.getAllLeases()
        ]);

        // 计算统计数据
        const totalHouses = housesData.data ? housesData.data.length : 0;
        const availableHouses = housesData.data ? housesData.data.filter(house => house.status === 'available').length : 0;
        const rentedHouses = housesData.data ? housesData.data.filter(house => house.status === 'rented').length : 0;
        const totalTenants = tenantsData.data ? tenantsData.data.length : 0;
        const pendingPayments = paymentsData.data ? paymentsData.data.length : 0;
        const totalLeases = leasesData.data ? leasesData.data.length : 0;

        setStats({
          totalHouses,
          availableHouses,
          rentedHouses,
          totalTenants,
          pendingPayments,
          totalLeases
        });
      } catch (error) {
        message.error('获取统计数据失败');
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <h1>管理员控制台</h1>
      <p>欢迎使用房屋租赁管理系统</p>
      <Spin spinning={loading} tip="加载统计数据中...">

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={8}>
          <Card hoverable>
            <Statistic
              title="总房屋数"
              value={stats.totalHouses}
              prefix={<AppstoreOutlined />}
            />
            <Space style={{ marginTop: 16 }}>
              <Link to="/admin/houses">
                <Button type="primary" size="small">查看所有房屋</Button>
              </Link>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card hoverable>
            <Statistic
              title="闲置房屋"
              value={stats.availableHouses}
              prefix={<AppstoreOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card hoverable>
            <Statistic
              title="已租房屋"
              value={stats.rentedHouses}
              prefix={<AppstoreOutlined />}
              valueStyle={{ color: '#fa541c' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card hoverable>
            <Statistic
              title="租客总数"
              value={stats.totalTenants}
              prefix={<UserOutlined />}
            />
            <Space style={{ marginTop: 16 }}>
              <Link to="/admin/tenants">
                <Button type="primary" size="small">查看所有租客</Button>
              </Link>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card hoverable>
            <Statistic
              title="待收租金"
              value={stats.pendingPayments}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
            <Space style={{ marginTop: 16 }}>
              <Link to="/admin/payments">
                <Button type="primary" size="small">查看待收租金</Button>
              </Link>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card hoverable>
            <Statistic
              title="租赁合同"
              value={stats.totalLeases}
              prefix={<FileTextOutlined />}
            />
            <Space style={{ marginTop: 16 }}>
              <Link to="/admin/leases">
                <Button type="primary" size="small">查看所有合同</Button>
              </Link>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* 快捷操作 */}
      <Card title="快捷操作" bordered={false}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Link to="/admin/houses/add">
              <Button type="primary" block>
                <AppstoreOutlined /> 添加新房屋
              </Button>
            </Link>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Link to="/admin/leases/add">
              <Button type="primary" block>
                <FileTextOutlined /> 签订新合同
              </Button>
            </Link>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Link to="/admin/payments">
              <Button type="primary" block>
                <DollarOutlined /> 收取租金
              </Button>
            </Link>
          </Col>
        </Row>
      </Card>
      </Spin>
    </div>
  );
};

export default AdminDashboard;