// client/src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { setAuthToken, removeAuthToken } from '../utils/authToken';
import { useDispatch } from 'react-redux';
import { setUser, clearUser } from '../redux/slices/authSlice';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (token) {
          setAuthToken(token);
          const response = await api.get('/auth/me');
          
          if (response.data.success) {
            dispatch(setUser(response.data.data));
          } else {
            // If token is invalid, clear everything
            removeAuthToken();
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            dispatch(clearUser());
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        removeAuthToken();
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        dispatch(clearUser());
      } finally {
        setLoading(false);
        setAuthChecked(true);
      }
    };

    checkAuth();
  }, [dispatch]);

  // Login user
  const login = async (credentials) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', credentials);
      
      if (response.data.success) {
        const { accessToken, refreshToken, user } = response.data.data;
        
        // Save tokens
        localStorage.setItem('token', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        // Set auth token for future requests
        setAuthToken(accessToken);
          // Set user in Redux store
        dispatch(setUser({
          ...user,
          token: accessToken,
          isAuthenticated: true
        }));
        
        toast.success('Login successful!');
        return { success: true, data: { user, accessToken, refreshToken } };
      } else {
        toast.error(response.data.message || 'Login failed');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Register user
  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', userData);
      
      if (response.data.success) {
        toast.success('Registration successful! Please verify your phone number.');
        return { success: true, data: response.data.data };
      } else {
        toast.error(response.data.message || 'Registration failed');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const verifyOTP = async (userId, otp) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/verify', { userId, otp });
      
      if (response.data.success) {
        const { accessToken, refreshToken, user } = response.data.data;
        
        // Save tokens
        localStorage.setItem('token', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        // Set auth token for future requests
        setAuthToken(accessToken);        // Set user and authentication state in Redux store
        dispatch(setUser({
          ...user,
          id: user.id,
          token: accessToken,
          isAuthenticated: true,
          isVerified: true
        }));
        
        toast.success('Phone verification successful!');
        return { success: true };
      } else {
        toast.error(response.data.message || 'Verification failed');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Verification failed. Please try again.';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const resendOTP = async (userId) => {
    try {
      const response = await api.post('/auth/resend-otp', { userId });
      
      if (response.data.success) {
        toast.success('OTP has been resent to your phone.');
        return { success: true };
      } else {
        toast.error(response.data.message || 'Failed to resend OTP');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend OTP. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Logout user
  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await api.post('/auth/logout', { refreshToken });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage and redux state regardless of API success
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      removeAuthToken();
      dispatch(clearUser());
      toast.success('Logged out successfully');
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      
      if (response.data.success) {
        toast.success('Password reset link has been sent to your email');
        return { success: true };
      } else {
        toast.error(response.data.message || 'Failed to send reset link');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset link. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Reset password
  const resetPassword = async (token, password) => {
    try {
      const response = await api.post(`/auth/reset-password/${token}`, { password });
      
      if (response.data.success) {
        toast.success('Password has been reset successfully');
        return { success: true };
      } else {
        toast.error(response.data.message || 'Failed to reset password');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      const response = await api.put('/users/profile', userData);
      
      if (response.data.success) {
        dispatch(setUser(response.data.data));
        toast.success('Profile updated successfully');
        return { success: true };
      } else {
        toast.error(response.data.message || 'Failed to update profile');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await api.put('/users/change-password', {
        currentPassword,
        newPassword
      });
      
      if (response.data.success) {
        toast.success('Password changed successfully');
        return { success: true };
      } else {
        toast.error(response.data.message || 'Failed to change password');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        authChecked,
        login,
        register,
        verifyOTP,
        resendOTP,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};