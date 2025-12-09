import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';

const TestPage = () => {
  const { user, loading } = useAuth();

  useEffect(() => {
    // 测试直接调用API获取用户信息
    const testUserMe = async () => {
      try {
        console.log('Testing userAPI.getMe()...');
        const response = await userAPI.getMe();
        console.log('userAPI.getMe() response:', response);
      } catch (error) {
        console.error('userAPI.getMe() error:', error);
      }
    };

    testUserMe();
  }, []);

  if (loading) {
    return <div>加载中...</div>;
  }

  return (
    <div>
      <h1>测试页面</h1>
      <h2>当前用户信息：</h2>
      <pre>{JSON.stringify(user, null, 2)}</pre>
      <h2>用户是否已登录：</h2>
      <div>{user ? '是' : '否'}</div>
      <h2>用户角色：</h2>
      <div>{user?.role || '未定义'}</div>
    </div>
  );
};

export default TestPage;