// client/src/services/menuService.js
import api from './api';

export const getAllMenuItems = async () => {
  try {
    const response = await api.get('/menu');
    const items = response?.data?.data || [];
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('Error fetching menu items:', error);
    return [];
  }
};

export const getMenuItem = async (id) => {
  try {
    const response = await api.get(`/menu/${id}`);
    return response?.data?.data || null;
  } catch (error) {
    console.error('Error fetching menu item:', error);
    return null;
  }
};

export const getPopularItems = async () => {
  try {
    const response = await api.get('/menu/popular');
    const items = response?.data?.data || [];
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('Error fetching popular items:', error);
    return [];
  }
};

export const getMenuByCategory = async (category) => {
  try {
    const response = await api.get(`/menu/category/${category}`);
    const items = response?.data?.data || [];
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('Error fetching category items:', error);
    return [];
  }
};

export const createMenuItem = async (formData) => {
  try {
    const response = await api.post('/menu', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error creating menu item:', error);
    return null;
  }
};

export const updateMenuItem = async (id, formData) => {
  try {
    const response = await api.put(`/menu/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error updating menu item:', error);
    return null;
  }
};

export const deleteMenuItem = async (id) => {
  try {
    const response = await api.delete(`/menu/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting menu item:', error);
    return null;
  }
};

export const toggleItemAvailability = async (id) => {
  try {
    const response = await api.post(`/menu/${id}/toggle-availability`);
    return response.data;
  } catch (error) {
    console.error('Error toggling item availability:', error);
    return null;
  }
};

export const setItemFeatured = async (id) => {
  try {
    const response = await api.post(`/menu/${id}/set-featured`);
    return response.data;
  } catch (error) {
    console.error('Error setting item as featured:', error);
    return null;
  }
};

export const batchUpdateItems = async (updates) => {
  try {
    const response = await api.post('/menu/batch-update', { updates });
    return response.data;
  } catch (error) {
    console.error('Error batch updating items:', error);
    return null;
  }
};


