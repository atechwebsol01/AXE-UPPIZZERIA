// client/src/services/orderService.js
import api from './api';

export const createOrder = async (orderData) => {
  const response = await api.post('/orders', orderData);
  return response.data;
};

export const getOrderDetails = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

export const getUserOrders = async () => {
  const response = await api.get('/orders/history');
  return response.data;
};

export const trackOrder = async (orderNumber) => {
  const response = await api.get(`/orders/track/${orderNumber}`);
  return response.data;
};

export const cancelOrder = async (orderId, reason) => {
  const response = await api.post(`/orders/${orderId}/cancel`, { reason });
  return response.data;
};

export const rateOrder = async (orderId, rating, comment) => {
  const response = await api.post(`/orders/${orderId}/rate`, { rating, comment });
  return response.data;
};

export const reorder = async (orderId) => {
  const response = await api.post(`/orders/${orderId}/reorder`);
  return response.data;
};

// Admin order functions
export const getAllOrders = async (params) => {
  const { page = 1, limit = 10, status, sortBy } = params || {};
  const queryParams = new URLSearchParams();
  
  queryParams.append('page', page);
  queryParams.append('limit', limit);
  
  if (status) queryParams.append('status', status);
  if (sortBy) queryParams.append('sortBy', sortBy);
  
  const response = await api.get(`/orders/admin/all?${queryParams.toString()}`);
  return response.data;
};

export const updateOrderStatus = async (orderId, status, note) => {
  const response = await api.put(`/orders/${orderId}/status`, { status, note });
  return response.data;
};

export const assignDeliveryPerson = async (orderId, deliveryPersonId) => {
  const response = await api.post(`/orders/${orderId}/assign-delivery`, { deliveryPersonId });
  return response.data;
};

export const getOrderStats = async () => {
  const response = await api.get('/orders/admin/dashboard');
  return response.data;
};