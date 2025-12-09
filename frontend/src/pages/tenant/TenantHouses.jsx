import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Table, Modal, message, Select, Input, Space, Tag } from 'antd';
import { EyeOutlined, CalendarOutlined, DollarOutlined, HomeOutlined, SearchOutlined } from '@ant-design/icons';
import { houseAPI, leaseAPI } from '../../services/api';

const { Title, Paragraph } = Typography;
const { Option } = Select;
const { Search } = Input;

const TenantHouses = () => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    minRent: '',
    maxRent: '',
    status: 'available'
  });

  // 加载可用房源列表
  useEffect(() => {
    fetchHouses();
  }, [filters]);

  const fetchHouses = async () => {
    setLoading(true);
    try {
      const params = {
        status: filters.status
      };
      
      if (filters.type) params.type = filters.type;
      if (filters.minRent) params.minRent = filters.minRent;
      if (filters.maxRent) params.maxRent = filters.maxRent;

      const response = await houseAPI.getAllHouses(params);
      setHouses(response.data);
    } catch (error) {
      message.error('获取房源列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 查看房源详情
  const showHouseDetail = (house) => {
    setSelectedHouse(house);
    setIsModalVisible(true);
  };

  // 关闭模态框
  const handleCancel = () => {
    setIsModalVisible(false);
    setSelectedHouse(null);
  };

  // 申请租赁
  const handleApplyLease = async () => {
    try {
      // 构造租赁申请数据
      const leaseData = {
        house: selectedHouse._id,
        startDate: new Date().toISOString(),
        // 这里可以让用户选择租期，暂时默认12个月
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        monthlyRent: selectedHouse.rent,
        rentDate: 15, // 每月15号为租金到期日
        status: 'pending'
      };
      
      await leaseAPI.createLease(leaseData);
      message.success('租赁申请已提交，等待房东审核');
      setIsModalVisible(false);
      setSelectedHouse(null);
    } catch (error) {
      message.error('租赁申请提交失败');
    }
  };

  // 处理筛选条件变化
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // 表格列定义
  const columns = [
    {
      title: '房屋地址',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true
    },
    {
      title: '户型',
      dataIndex: 'type',
      key: 'type',
      render: (text) => <Tag color="blue">{text}</Tag>,
      responsive: ['md']
    },
    {
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      render: (text) => `${text} ㎡`,
      responsive: ['md']
    },
    {
      title: '租金',
      dataIndex: 'rent',
      key: 'rent',
      render: (text) => (
        <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
          <DollarOutlined /> ¥{text}/月
        </span>
      )
    },
    {
      title: '楼层',
      dataIndex: 'floor',
      key: 'floor',
      render: (text, record) => `${text}/${record.totalFloors}`,
      responsive: ['md']
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="primary" size="small" icon={<EyeOutlined />} onClick={() => showHouseDetail(record)}>
          详情
        </Button>
      )
    }
  ];

  return (
    <div>
      <Card title="房源列表">
        {/* 筛选条件 */}
        <div className="tenant-houses-filter" style={{ marginBottom: 20, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'end' }}>
          <Space>
            <Typography.Text strong>户型:</Typography.Text>
            <Select
              value={filters.type}
              onChange={(value) => handleFilterChange('type', value)}
              placeholder="全部"
              style={{ width: 120 }}
              size="middle"
            >
              <Option value="">全部</Option>
              <Option value="一室一厅">一室一厅</Option>
              <Option value="两室一厅">两室一厅</Option>
              <Option value="三室一厅">三室一厅</Option>
              <Option value="三室两厅">三室两厅</Option>
              <Option value="四室两厅">四室两厅</Option>
            </Select>
          </Space>

          <Space>
            <Typography.Text strong>租金范围:</Typography.Text>
            <Input
              placeholder="最低"
              type="number"
              value={filters.minRent}
              onChange={(e) => handleFilterChange('minRent', e.target.value)}
              style={{ width: 100 }}
              size="middle"
            />
            <Typography.Text>-</Typography.Text>
            <Input
              placeholder="最高"
              type="number"
              value={filters.maxRent}
              onChange={(e) => handleFilterChange('maxRent', e.target.value)}
              style={{ width: 100 }}
              size="middle"
            />
          </Space>

          <Search
            placeholder="搜索地址"
            allowClear
            enterButton={<SearchOutlined />}
            size="middle"
            onSearch={(value) => handleFilterChange('search', value)}
            style={{ width: 300 }}
          />
        </div>

        {/* 房源列表 */}
        <Table
          columns={columns}
          dataSource={houses}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10, size: 'small' }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* 房源详情模态框 */}
      {selectedHouse && (
        <Modal
          title="房源详情"
          open={isModalVisible}
          onCancel={handleCancel}
          footer={[
            <Button key="back" onClick={handleCancel} size="small">
              关闭
            </Button>,
            <Button key="apply" type="primary" size="small" onClick={handleApplyLease}>
              申请租赁
            </Button>
          ]}
          width={800}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <Title level={4}>基本信息</Title>
              <Paragraph>
                <strong>地址:</strong> {selectedHouse.address}
              </Paragraph>
              <Paragraph>
                <strong>户型:</strong> {selectedHouse.type}
              </Paragraph>
              <Paragraph>
                <strong>面积:</strong> {selectedHouse.area} ㎡
              </Paragraph>
              <Paragraph>
                <strong>租金:</strong> ¥{selectedHouse.rent}/月
              </Paragraph>
              <Paragraph>
                <strong>押金:</strong> ¥{selectedHouse.deposit}
              </Paragraph>
              <Paragraph>
                <strong>朝向:</strong> {selectedHouse.orientation}
              </Paragraph>
              <Paragraph>
                <strong>楼层:</strong> {selectedHouse.floor}/{selectedHouse.totalFloors}
              </Paragraph>
            </div>

            <div>
              <Title level={4}>设施</Title>
              {selectedHouse.facilities && selectedHouse.facilities.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedHouse.facilities.map((facility, index) => (
                    <Tag key={index} color="green">{facility}</Tag>
                  ))}
                </div>
              ) : (
                <Paragraph>暂无设施信息</Paragraph>
              )}
            </div>

            <div>
              <Title level={4}>房屋描述</Title>
              <Paragraph>{selectedHouse.description || '暂无描述'}</Paragraph>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TenantHouses;