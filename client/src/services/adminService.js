// client/src/services/adminService.js
import api from './api';

export const getDashboardStats = async (timeRange = 'today') => {
  const response = await api.get(`/admin/stats?timeRange=${timeRange}`);
  return response.data;
};

export const getRecentOrders = async () => {
  const response = await api.get('/admin/orders/recent');
  return response.data;
};

export const getTopProducts = async () => {
  const response = await api.get('/admin/products/top');
  return response.data;
};

export const getStaffMembers = async () => {
  const response = await api.get('/admin/staff');
  return response.data;
};

export const createStaffMember = async (staffData) => {
  const response = await api.post('/admin/staff', staffData);
  return response.data;
};

export const updateStaffMember = async (id, staffData) => {
  const response = await api.put(`/admin/staff/${id}`, staffData);
  return response.data;
};

export const deleteStaffMember = async (id) => {
  const response = await api.delete(`/admin/staff/${id}`);
  return response.data;
};

export const getPromotions = async () => {
  const response = await api.get('/admin/promotions');
  return response.data;
};

export const createPromotion = async (promotionData) => {
  const response = await api.post('/admin/promotions', promotionData);
  return response.data;
};

export const updatePromotion = async (id, promotionData) => {
  const response = await api.put(`/admin/promotions/${id}`, promotionData);
  return response.data;
};

export const deletePromotion = async (id) => {
  const response = await api.delete(`/admin/promotions/${id}`);
  return response.data;
};

export const getSalesAnalytics = async (period = 'month') => {
  const response = await api.get(`/admin/analytics/sales?period=${period}`);
  return response.data;
};

export const getCustomerAnalytics = async () => {
  const response = await api.get('/admin/analytics/customers');
  return response.data;
};

export const getProductAnalytics = async () => {
  const response = await api.get('/admin/analytics/products');
  return response.data;
};

export const exportAnalytics = async (type) => {
  const response = await api.get(`/admin/analytics/export/${type}`, {
    responseType: 'blob'
  });
  return response.data;
};

export const getSettings = async () => {
  const response = await api.get('/admin/settings');
  return response.data;
};

export const updateSettings = async (settings) => {
  const response = await api.put('/admin/settings', settings);
  return response.data;
};

export const getAllCustomers = async (params) => {
  const { page = 1, limit = 10, sortBy, search } = params || {};
  const queryParams = new URLSearchParams();
  
  queryParams.append('page', page);
  queryParams.append('limit', limit);
  
  if (sortBy) queryParams.append('sortBy', sortBy);
  if (search) queryParams.append('search', search);
  
  const response = await api.get(`/admin/customers?${queryParams}`);
  return response.data;
};

export const getCustomerDetails = async (id) => {
  const response = await api.get(`/admin/customers/${id}`);
  return response.data;
};