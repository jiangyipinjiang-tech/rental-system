import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Upload, message, Space, InputNumber } from 'antd';
import { PlusOutlined, UploadOutlined, MinusCircleOutlined } from '@ant-design/icons';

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
        type: house.type,
        area: house.area,
        rent: house.rent,
        deposit: house.deposit,
        orientation: house.orientation,
        floor: house.floor,
        totalFloors: house.totalFloors,
        facilities: house.facilities || [],
        description: house.description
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
  const handlePhotoChange = (info, type) => {
    let fileList = info.fileList;
    
    // 限制每个类型的照片数量
    fileList = fileList.slice(-10); // 最多10张
    
    // 更新上传状态
    setUploadedPhotos(prev => ({
      ...prev,
      [type]: fileList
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
      formData.append('type', values.type);
      formData.append('area', values.area);
      formData.append('rent', values.rent);
      formData.append('deposit', values.deposit);
      if (values.orientation) {
        formData.append('orientation', values.orientation);
      }
      if (values.floor) {
        formData.append('floor', values.floor);
      }
      if (values.totalFloors) {
        formData.append('totalFloors', values.totalFloors);
      }
      if (values.facilities && values.facilities.length > 0) {
        formData.append('facilities', JSON.stringify(values.facilities));
      }
      if (values.description) {
        formData.append('description', values.description);
      }
      
      // 添加照片文件
      Object.keys(uploadedPhotos).forEach(type => {
        uploadedPhotos[type].forEach(file => {
          if (file.originFileObj) { // 只上传新选择的文件
            formData.append(`${type}`, file.originFileObj);
          }
        });
      });

      // 调用父组件的提交方法
      await onSubmit(formData);
    } catch (error) {
      message.error('提交失败，请稍后重试');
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
      onChange={(info) => handlePhotoChange(info, type)}
      fileList={uploadedPhotos[type]}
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
        name="type"
        label="户型"
        rules={[{ required: true, message: '请选择户型' }]}
      >
        <Select placeholder="请选择户型" size="middle">
          <Option value="一室一厅">一室一厅</Option>
          <Option value="两室一厅">两室一厅</Option>
          <Option value="三室一厅">三室一厅</Option>
          <Option value="三室两厅">三室两厅</Option>
          <Option value="四室两厅">四室两厅</Option>
          <Option value="其他">其他</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="area"
        label="面积（平方米）"
        rules={[{ required: true, message: '请输入面积' }]}
      >
        <InputNumber placeholder="请输入面积" min={0} step={0.1} size="middle" style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        name="rent"
        label="租金（元/月）"
        rules={[{ required: true, message: '请输入租金' }]}
      >
        <InputNumber placeholder="请输入租金" min={0} step={10} size="middle" style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        name="deposit"
        label="押金（元）"
        rules={[{ required: true, message: '请输入押金' }]}
      >
        <InputNumber placeholder="请输入押金" min={0} step={100} size="middle" style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        name="orientation"
        label="朝向"
      >
        <Select placeholder="请选择朝向" size="middle">
          <Option value="东">东</Option>
          <Option value="南">南</Option>
          <Option value="西">西</Option>
          <Option value="北">北</Option>
          <Option value="东南">东南</Option>
          <Option value="西南">西南</Option>
          <Option value="东北">东北</Option>
          <Option value="西北">西北</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="floor"
        label="楼层"
      >
        <InputNumber placeholder="请输入楼层" min={1} size="middle" style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        name="totalFloors"
        label="总楼层"
      >
        <InputNumber placeholder="请输入总楼层" min={1} size="middle" style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        label="设施"
      >
        <Form.List
          name="facilities"
          initialValue={[]}
        >
          {(fields, { add, remove }) => (
            <>
              {fields.map((field, index) => (
                <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                  <Form.Item
                    {...field}
                    rules={[{ required: true, message: '请输入设施名称' }]}
                    noStyle
                  >
                    <Input placeholder="设施名称" style={{ width: '60%' }} />
                  </Form.Item>
                  {index > 0 && <MinusCircleOutlined onClick={() => remove(field.name)} />}
                </Space>
              ))}
              <Form.Item>
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加设施
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form.Item>

      <Form.Item
        name="description"
        label="房屋描述"
      >
        <Input.TextArea rows={4} placeholder="请输入房屋描述" size="middle" />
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