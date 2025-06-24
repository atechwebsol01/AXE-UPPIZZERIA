import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaMapMarkerAlt, FaMotorcycle, FaPrint, FaShare } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { formatCurrency } from '../utils/formatCurrency';

const OrderConfirmationPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderDetails, setOrderDetails] = useState(null);
  const { user } = useSelector(state => state.auth);
  const currency = useSelector(state => state.currency.current);
  
  // Get order details from location state or fetch from API
  useEffect(() => {
    if (location.state?.orderId) {
      // Use order details from location state
      setOrderDetails({
        orderId: location.state.orderId,
        total: location.state.total,
        deliveryTime: location.state.deliveryTime,
        paymentMethod: location.state.paymentMethod || 'Not specified',
        estimatedDeliveryTime: getEstimatedDeliveryTime(location.state.deliveryTime)
      });
    } else {
      // If no order details in state, redirect to home
      navigate('/');
    }
  }, [location, navigate]);
  
  // Helper function to get estimated delivery time
  const getEstimatedDeliveryTime = (deliveryTime) => {
    if (deliveryTime === 'As soon as possible') {
      const now = new Date();
      const estimatedTime = new Date(now.getTime() + 45 * 60000); // Add 45 minutes
      return estimatedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return deliveryTime;
  };
  
  // Handle print order
  const handlePrintOrder = () => {
    window.print();
  };
  
  // Handle share order
  const handleShareOrder = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Axe-up Pizzeria Order',
          text: `I just ordered from Axe-up Pizzeria! Order #${orderDetails.orderId}`,
          url: window.location.href
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that don't support share API
      // Copy to clipboard
      navigator.clipboard.writeText(
        `I just ordered from Axe-up Pizzeria! Order #${orderDetails.orderId}. Track it at: ${window.location.origin}/track-order`
      );
      alert('Order details copied to clipboard!');
    }
  };
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        duration: 0.5, 
        when: "beforeChildren",
        staggerChildren: 0.1
      } 
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4 } 
    }
  };
  
  if (!orderDetails) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="container mx-auto px-4 max-w-3xl"
      >
        {/* Success Message */}
        <motion.div 
          variants={itemVariants}
          className="bg-white rounded-xl shadow-md overflow-hidden mb-8"
        >
          <div className="p-6 bg-green-50 border-b border-green-100 flex items-center">
            <FaCheckCircle className="text-green-500 text-4xl mr-4" />
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Order Confirmed!</h1>
              <p className="text-gray-600">
                Thanks for your order, {user?.firstName || 'valued customer'}!
              </p>
            </div>
          </div>
          
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-2">Order Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Order Number</p>
                  <p className="font-medium">{orderDetails.orderId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="font-medium">{formatCurrency(orderDetails.total, currency?.code)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Payment Method</p>
                  <p className="font-medium capitalize">{orderDetails.paymentMethod.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-medium">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <div className="mb-6 bg-orange-50 p-4 rounded-lg">
              <div className="flex items-start">
                <FaMotorcycle className="text-orange-500 text-xl mr-3 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-800">Delivery Information</h3>
                  <p className="text-gray-600">
                    Estimated delivery by <span className="font-medium">{orderDetails.estimatedDeliveryTime}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    A delivery agent will contact you when they're near.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePrintOrder}
                className="flex items-center justify-center py-2 px-4 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <FaPrint className="mr-2" />
                Print Receipt
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleShareOrder}
                className="flex items-center justify-center py-2 px-4 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <FaShare className="mr-2" />
                Share Order
              </motion.button>
            </div>
          </div>
        </motion.div>
        
        {/* Actions */}
        <motion.div 
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <Link to="/track-order">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-red-600 text-white rounded-xl p-6 shadow-md hover:bg-red-700 transition-colors"
            >
              <FaMotorcycle className="text-3xl mb-2" />
              <h3 className="text-lg font-bold mb-1">Track Your Order</h3>
              <p className="text-red-100">
                See real-time updates on your delivery
              </p>
            </motion.div>
          </Link>
          
          <Link to="/menu">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white rounded-xl p-6 shadow-md border border-gray-200 hover:border-red-300 transition-colors"
            >
              <FaMapMarkerAlt className="text-3xl text-red-600 mb-2" />
              <h3 className="text-lg font-bold text-gray-800 mb-1">Continue Shopping</h3>
              <p className="text-gray-600">
                Browse more delicious items from our menu
              </p>
            </motion.div>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default OrderConfirmationPage;