import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/mobile-responsive.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import { ConfigProvider } from 'antd';
// Ant Design v5 推荐的样式重置引入，确保组件样式正确加载，避免空白样式导致的可视问题
import 'antd/dist/reset.css';
import zhCN from 'antd/locale/zh_CN';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import HouseList from './pages/admin/HouseList';
import TenantList from './pages/admin/TenantList';
import LeaseList from './pages/admin/LeaseList';
import PaymentList from './pages/admin/PaymentList';
import Settings from './pages/admin/Settings';
import TenantLayout from './pages/tenant/TenantLayout';
import TenantProfile from './pages/tenant/TenantProfile';
import TenantLeases from './pages/tenant/TenantLeases';
import TenantPayments from './pages/tenant/TenantPayments';
import TenantHouses from './pages/tenant/TenantHouses';
import LandlordLayout from './pages/landlord/LandlordLayout';
import LandlordProfile from './pages/landlord/LandlordProfile';
import LandlordHouses from './pages/landlord/LandlordHouses';
import LandlordLeases from './pages/landlord/LandlordLeases';
import LandlordPayments from './pages/landlord/LandlordPayments';
import LandlordHouseDetail from './pages/landlord/LandlordHouseDetail';
import TestPage from './pages/TestPage';
import SimpleTestPage from './pages/SimpleTestPage';
import UltraSimpleTest from './pages/UltraSimpleTest';
import ErrorBoundary from './components/ErrorBoundary';

// 私有路由组件
const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>加载中...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// 登录后根据角色重定向
const RedirectAfterLogin = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>加载中...</div>;
  }

  if (user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else if (user.role === 'tenant') {
      return <Navigate to="/tenant/profile" replace />;
    } else if (user.role === 'landlord') {
      return <Navigate to="/landlord/profile" replace />;
    }
  }

  return <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RedirectAfterLogin />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/simple-test" element={<SimpleTestPage />} />
        <Route path="/ultra-simple-test" element={<UltraSimpleTest />} />
        
        {/* 管理员路由 */}
        <Route path="/admin" element={<PrivateRoute allowedRoles={['admin']}><AdminLayout><AdminDashboard /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/houses" element={<PrivateRoute allowedRoles={['admin']}><AdminLayout><HouseList /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/tenants" element={<PrivateRoute allowedRoles={['admin']}><AdminLayout><TenantList /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/leases" element={<PrivateRoute allowedRoles={['admin']}><AdminLayout><LeaseList /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/payments" element={<PrivateRoute allowedRoles={['admin']}><AdminLayout><PaymentList /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/settings" element={<PrivateRoute allowedRoles={['admin']}><AdminLayout><Settings /></AdminLayout></PrivateRoute>} />
        
        {/* 租客路由 */}
        <Route path="/tenant/houses" element={<PrivateRoute allowedRoles={['tenant']}><TenantLayout><TenantHouses /></TenantLayout></PrivateRoute>} />
        <Route path="/tenant/profile" element={<PrivateRoute allowedRoles={['tenant']}><TenantLayout><TenantProfile /></TenantLayout></PrivateRoute>} />
        <Route path="/tenant/leases" element={<PrivateRoute allowedRoles={['tenant']}><TenantLayout><TenantLeases /></TenantLayout></PrivateRoute>} />
        <Route path="/tenant/payments" element={<PrivateRoute allowedRoles={['tenant']}><TenantLayout><TenantPayments /></TenantLayout></PrivateRoute>} />
        
        {/* 房东路由 */}
        <Route path="/landlord/profile" element={<PrivateRoute allowedRoles={['landlord']}><LandlordLayout><LandlordProfile /></LandlordLayout></PrivateRoute>} />
        <Route path="/landlord/houses" element={<PrivateRoute allowedRoles={['landlord']}><LandlordLayout><LandlordHouses /></LandlordLayout></PrivateRoute>} />
        <Route path="/landlord/houses/:id" element={<PrivateRoute allowedRoles={['landlord']}><LandlordLayout><LandlordHouseDetail /></LandlordLayout></PrivateRoute>} />
        <Route path="/landlord/leases" element={<PrivateRoute allowedRoles={['landlord']}><LandlordLayout><LandlordLeases /></LandlordLayout></PrivateRoute>} />
        <Route path="/landlord/payments" element={<PrivateRoute allowedRoles={['landlord']}><LandlordLayout><LandlordPayments /></LandlordLayout></PrivateRoute>} />
      </Routes>
    </Router>
  );
};

// 渲染应用
// 全局错误监听，捕获未处理的异常并打印到控制台，防止白屏无日志
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    console.error('Global error captured:', e.error || e.message || e);
  });
  window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled rejection:', e.reason || e);
  });
}
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN}>
      <AuthProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </AuthProvider>
    </ConfigProvider>
  </React.StrictMode>
);