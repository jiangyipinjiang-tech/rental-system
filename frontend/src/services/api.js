import axios from 'axios';

// 创建axios实例
// 优先使用环境变量 VITE_API_BASE（或其他环境变量），回退到默认后端端口 5007
// 后端默认在本项目中通常运行在 5007（由 server.js 的 PORT 或 .env 决定）
const DEFAULT_API_BASE = 'http://localhost:5007/api';
const apiBase = import.meta.env.VITE_API_BASE || DEFAULT_API_BASE;

const api = axios.create({
  baseURL: apiBase,
  timeout: 10000
});

// 请求拦截器，添加token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error.response?.data?.message || error.message);
    console.error('Error Details:', error);
    // 确保返回的错误对象包含response属性
    return Promise.reject(error);
  }
);

// 用户相关API
export const userAPI = {
  login: (data) => api.post('/users/login', data),
  register: (data) => api.post('/users/register', data),
  getMe: () => api.get('/users/me'),
  updateUser: (data) => api.put('/users/update', data),
  uploadContractPhoto: (formData) => api.post('/users/upload-contract-photo', formData)
};

// 房屋相关API
export const houseAPI = {
  getAllHouses: (params) => api.get('/houses', { params }),
  getHouseById: (id) => api.get(`/houses/${id}`),
  createHouse: (data) => api.post('/houses', data),
  updateHouse: (id, data) => api.put(`/houses/${id}`, data),
  deleteHouse: (id) => api.delete(`/houses/${id}`),
  updateHouseStatus: (id, data) => api.put(`/houses/${id}/status`, data),
  getLandlordHouses: () => api.get('/houses/landlord/me') // 获取房东的房屋列表
};

// 租客相关API
export const tenantAPI = {
  getTenants: () => api.get('/tenants'),
  getTenantById: (id) => api.get(`/tenants/${id}`),
  createTenant: (data) => api.post('/tenants', data),
  updateTenant: (id, data) => api.put(`/tenants/${id}`, data),
  deleteTenant: (id) => api.delete(`/tenants/${id}`)
};

// 租赁合同相关API
export const leaseAPI = {
  getLeases: () => api.get('/leases'),
  getAllLeases: () => api.get('/leases'),
  getLeaseById: (id) => api.get(`/leases/${id}`),
  getTenantLeases: () => api.get('/leases/tenant/me'),
  getLandlordLeases: () => api.get('/leases/landlord/me'),
  createLease: (data) => api.post('/leases', data),
  updateLease: (id, data) => api.put(`/leases/${id}`, data),
  deleteLease: (id) => api.delete(`/leases/${id}`)
};

// 租金支付相关API
export const paymentAPI = {
  getPayments: () => api.get('/payments'),
  getAllPayments: () => api.get('/payments'),
  getTenantPayments: () => api.get('/payments/tenant/me'),
  getLandlordPayments: () => api.get('/payments/landlord/me'),
  getHousePayments: (houseId) => api.get(`/payments/house/${houseId}`),
  markAsPaid: (id) => api.put(`/payments/${id}/paid`),
  generateReminders: () => api.post('/payments/reminders/generate'),
  sendOverdueReminders: () => api.post('/payments/reminders/overdue'),
  getPendingPayments: () => api.get('/payments/pending'),
  getOverduePayments: () => api.get('/payments/overdue'),
  deletePayment: (id) => api.delete(`/payments/${id}`),
  // 创建支付宝支付
  createAlipayPayment: (paymentId) => api.post('/payments/alipay/create', { paymentId }),
  // 模拟支付宝支付成功
  simulateAlipayPayment: (paymentId) => api.post('/payments/alipay/simulate', { paymentId })
};

export default api;