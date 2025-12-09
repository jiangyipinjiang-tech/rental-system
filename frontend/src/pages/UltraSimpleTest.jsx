import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const UltraSimpleTest = () => {
  const { user, loading, isAuthenticated, login } = useAuth();

  useEffect(() => {
    console.log('User:', user);
    console.log('Loading:', loading);
    console.log('Is authenticated:', isAuthenticated);
  }, [user, loading, isAuthenticated]);

  const handleTestLogin = async () => {
    try {
      // 使用已知的测试账户进行登录
      const result = await login('13800138000', 'password123');
      console.log('Login result:', result);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  if (loading) {
    return <div>加载中...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>超简单测试页面</h1>
      <button onClick={handleTestLogin}>测试登录</button>
      <div>
        <h2>用户状态：</h2>
        <p>已登录: {isAuthenticated ? '是' : '否'}</p>
        <p>用户信息：{JSON.stringify(user, null, 2)}</p>
      </div>
    </div>
  );
};

export default UltraSimpleTest;