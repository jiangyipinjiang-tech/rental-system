import React, { createContext, useState, useContext, useEffect } from 'react';
import { userAPI } from '../services/api';

// 创建认证上下文
const AuthContext = createContext(null);

// 认证提供者组件
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 初始化时检查用户登录状态
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        console.log('Check auth token:', token);
        if (token) {
          // 获取用户信息
          const userData = await userAPI.getMe();
          console.log('Get me data:', userData);
          
          // 后端返回的数据结构是 { success: true, data: { ... } }
          if (userData.success) {
            setUser(userData.data);
            console.log('Set user from getMe:', userData.data);
          } else {
            localStorage.removeItem('token');
          }
        }
      } catch (error) {
        console.error('认证检查失败:', error);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // 登录
  const login = async (identifier, password) => {
    try {
      const loginData = await userAPI.login({ identifier, password });
      console.log('Login data:', loginData);
      
      // 后端返回的数据结构是 { success: true, data: { ... } }
      if (loginData.success) {
        const { token, ...userInfo } = loginData.data;
        console.log('User info:', userInfo);
        
        // 保存token到localStorage
        localStorage.setItem('token', token);
        
        // 设置用户信息
        setUser(userInfo);
        
        return { success: true, data: userInfo };
      } else {
        return { 
          success: false, 
          message: loginData.message || '登录失败，请检查手机号和密码' 
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error?.message || '登录失败，请检查手机号和密码' 
      };
    }
  };

  // 注册
  const register = async (userData) => {
    try {
      const registerData = await userAPI.register(userData);
      
      // 后端返回的数据结构是 { success: true, data: { ... } }
      if (registerData.success) {
        return { success: true, data: registerData.data };
      } else {
        return { 
          success: false, 
          message: registerData.message || '注册失败，请稍后重试' 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        message: error?.message || '注册失败，请稍后重试' 
      };
    }
  };

  // 登出
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  // 更新用户信息
  const updateUserInfo = (newUserInfo) => {
    setUser(prev => ({ ...prev, ...newUserInfo }));
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        login, 
        register, 
        logout, 
        updateUserInfo,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isTenant: user?.role === 'tenant',
        isLandlord: user?.role === 'landlord'
      }} 
    >
      {children}
    </AuthContext.Provider>
  );
};

// 自定义Hook，方便组件使用认证上下文
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth必须在AuthProvider内部使用');
  }
  return context;
};