import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const SimpleTestPage = () => {
  const { user, loading, isAuthenticated, isAdmin, isTenant } = useAuth();

  if (loading) {
    return <div>加载中...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>简单测试页面</h1>
      <div style={{ marginBottom: '20px' }}>
        <h2>用户状态：</h2>
        <p>加载中: {loading ? '是' : '否'}</p>
        <p>已登录: {isAuthenticated ? '是' : '否'}</p>
        <p>是管理员: {isAdmin ? '是' : '否'}</p>
        <p>是租客: {isTenant ? '是' : '否'}</p>
      </div>
      <div>
        <h2>用户信息：</h2>
        <pre>{JSON.stringify(user, null, 2)}</pre>
      </div>
    </div>
  );
};

export default SimpleTestPage;