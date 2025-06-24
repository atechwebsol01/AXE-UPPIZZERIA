// client/src/services/userService.js
import api from './api';

export const getUserProfile = async () => {
  const response = await api.get('/users/profile');
  return response.data;
};

export const updateProfile = async (userData) => {
  const response = await api.put('/users/profile', userData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await api.put('/users/change-password', passwords);
  return response.data;
};

export const getAddresses = async () => {
  const response = await api.get('/users/addresses');
  return response.data;
};

export const addAddress = async (address) => {
  const response = await api.post('/users/addresses', address);
  return response.data;
};

export const updateAddress = async (id, address) => {
  const response = await api.put(`/users/addresses/${id}`, address);
  return response.data;
};

export const deleteAddress = async (id) => {
  const response = await api.delete(`/users/addresses/${id}`);
  return response.data;
};

export const setDefaultAddress = async (id) => {
  const response = await api.put(`/users/addresses/${id}/set-default`);
  return response.data;
};

export const getFavorites = async () => {
  const response = await api.get('/users/favorites');
  return response.data;
};

export const addToFavorites = async (itemId) => {
  const response = await api.post('/users/favorites', { itemId });
  return response.data;
};

export const removeFromFavorites = async (itemId) => {
  const response = await api.delete(`/users/favorites/${itemId}`);
  return response.data;
};

