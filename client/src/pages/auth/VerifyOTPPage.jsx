import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { FaLock } from 'react-icons/fa';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const VerifyOTPPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP, resendOTP } = useAuth();
  
  const [userId, setUserId] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimeout, setResendTimeout] = useState(60);
  
  useEffect(() => {
    // Get userId from location state
    const state = location.state;
    if (!state || !state.userId) {
      navigate('/login');
      return;
    }
    setUserId(state.userId);
  }, [location, navigate]);
  
  useEffect(() => {
    // Countdown for resend button
    let interval;
    if (resendTimeout > 0) {
      interval = setInterval(() => {
        setResendTimeout(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimeout]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!otp) {
      toast.error('Please enter the verification code');
      return;
    }
    
    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }
    
    setLoading(true);
      try {
      const result = await verifyOTP(userId, otp);
      if (result.success) {
        toast.success('Phone number verified successfully! Welcome to Axe-up Pizzeria!');
        navigate('/', { replace: true });  // Use replace to prevent going back to verification
      } else {
        toast.error(result.message || 'Verification failed');
      }
    } catch (error) {
      toast.error('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleResendOTP = async () => {
    if (resendTimeout > 0) return;
    
    setLoading(true);
    try {
      const result = await resendOTP(userId);
      if (result.success) {
        setResendTimeout(60);
        toast.success('A new verification code has been sent to your phone');
      } else {
        toast.error(result.message || 'Failed to resend code');
      }
    } catch (error) {
      toast.error('Failed to resend verification code');
    } finally {
      setLoading(false);
    }
  };
  
  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };
  
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8"
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
          Verify Your Phone Number
        </h2>        <p className="mt-2 text-center text-sm text-gray-600">
          Enter the verification code sent to {location.state?.phoneNumber || 'your phone number'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                Verification Code
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  placeholder="Enter 6-digit code"
                  required
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Enter the 6-digit code we sent to your phone
              </p>
            </div>

            <div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? <LoadingSpinner size={24} color="#FFFFFF" /> : 'Verify'}
              </motion.button>
            </div>
          </form>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={loading || resendTimeout > 0}
              className="w-full text-center text-sm font-medium text-red-600 hover:text-red-500 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {resendTimeout > 0 ? `Resend code in ${resendTimeout}s` : 'Resend code'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VerifyOTPPage;
