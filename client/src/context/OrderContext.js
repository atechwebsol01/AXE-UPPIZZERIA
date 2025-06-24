// client/src/context/OrderContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { useSelector } from 'react-redux';

const OrderContext = createContext();

export const useOrder = () => useContext(OrderContext);

export const OrderProvider = ({ children }) => {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [orderStatus, setOrderStatus] = useState({});
  const [loading, setLoading] = useState(false);
  const [orderHistoryLoading, setOrderHistoryLoading] = useState(false);

  // Memoize fetchOrderHistory function
  const fetchOrderHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    
    setOrderHistoryLoading(true);
    try {
      const response = await api.get('/orders/history');
      
      if (response.data.success) {
        setOrderHistory(response.data.data);
        return { success: true, data: response.data.data };
      } else {
        console.error('Failed to fetch order history:', response.data.message);
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Order history fetch error:', error);
      return { success: false, message: error.message };
    } finally {
      setOrderHistoryLoading(false);
    }
  }, [isAuthenticated]);

  // Load order history for authenticated users
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchOrderHistory();
    }
  }, [isAuthenticated, user, fetchOrderHistory]);

  // Create a new order
  const createOrder = async (orderData) => {
    setLoading(true);
    try {
      const response = await api.post('/orders', orderData);
      
      if (response.data.success) {
        setCurrentOrder(response.data.data);
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Failed to create order');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create order. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Get order details
  const getOrderDetails = async (orderId) => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${orderId}`);
      
      if (response.data.success) {
        setCurrentOrder(response.data.data);
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Failed to fetch order details');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch order details. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Track order status
  const trackOrder = async (orderNumber) => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/track/${orderNumber}`);
      
      if (response.data.success) {
        setOrderStatus(response.data.data);
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Failed to track order');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to track order. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Cancel order
  const cancelOrder = async (orderId, reason) => {
    setLoading(true);
    try {
      const response = await api.post(`/orders/${orderId}/cancel`, { reason });
      
      if (response.data.success) {
        // Update current order if it's the one being cancelled
        if (currentOrder && currentOrder._id === orderId) {
          setCurrentOrder(response.data.data);
        }
        
        // Update order in history
        setOrderHistory(prevHistory => {
          return prevHistory.map(order => {
            if (order._id === orderId) {
              return response.data.data;
            }
            return order;
          });
        });
        
        toast.success('Order cancelled successfully');
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Failed to cancel order');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cancel order. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Rate order
  const rateOrder = async (orderId, rating, comment) => {
    setLoading(true);
    try {
      const response = await api.post(`/orders/${orderId}/rate`, {
        rating,
        comment
      });
      
      if (response.data.success) {
        // Update current order if it's the one being rated
        if (currentOrder && currentOrder._id === orderId) {
          setCurrentOrder(response.data.data);
        }
        
        // Update order in history
        setOrderHistory(prevHistory => {
          return prevHistory.map(order => {
            if (order._id === orderId) {
              return response.data.data;
            }
            return order;
          });
        });
        
        toast.success('Thank you for your feedback!');
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Failed to submit rating');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit rating. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Reorder from previous order
  const reorder = async (orderId) => {
    setLoading(true);
    try {
      const response = await api.post(`/orders/${orderId}/reorder`);
      
      if (response.data.success) {
        setCurrentOrder(response.data.data);
        toast.success('Items added to cart');
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Failed to reorder');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reorder. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <OrderContext.Provider
      value={{
        currentOrder,
        orderHistory,
        orderStatus,
        loading,
        orderHistoryLoading,
        createOrder,
        getOrderDetails,
        fetchOrderHistory,
        trackOrder,
        cancelOrder,
        rateOrder,
        reorder
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};