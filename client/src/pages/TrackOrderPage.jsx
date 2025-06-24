import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FaSearch, FaMotorcycle, FaCheckCircle, FaClock, FaUtensils, FaBox } from 'react-icons/fa';
import { trackOrder } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';
import { useSelector } from 'react-redux';

const TrackOrderPage = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [orderDetails, setOrderDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const currency = useSelector(state => state.currency.current);
  
  // Track progress with current step
  const [currentStep, setCurrentStep] = useState(0);
  
  // Order status steps
  const steps = [
    { id: 'pending', label: 'Order Placed', icon: <FaCheckCircle /> },
    { id: 'confirmed', label: 'Order Confirmed', icon: <FaClock /> },
    { id: 'preparing', label: 'Preparing', icon: <FaUtensils /> },
    { id: 'ready', label: 'Ready for Pickup', icon: <FaBox /> },
    { id: 'out_for_delivery', label: 'Out for Delivery', icon: <FaMotorcycle /> },
    { id: 'delivered', label: 'Delivered', icon: <FaCheckCircle /> }
  ];
  
  // Handle input change
  const handleChange = (e) => {
    setOrderNumber(e.target.value);
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!orderNumber.trim()) {
      toast.error('Please enter an order number');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await trackOrder(orderNumber);
      
      if (response.success) {
        setOrderDetails(response.data);
        
        // Set current step based on order status
        const statusIndex = steps.findIndex(step => step.id === response.data.status);
        setCurrentStep(statusIndex !== -1 ? statusIndex : 0);
        
        toast.success('Order found!');
      } else {
        toast.error(response.message || 'Failed to track order');
      }
    } catch (error) {
      console.error('Error tracking order:', error);
      toast.error(error.response?.data?.message || 'Failed to track order. Please try again.');
    } finally {
      setIsLoading(false);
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
  
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Track Your Order</h1>
            <p className="text-gray-600 max-w-md mx-auto">
              Enter your order number to see real-time updates on your delivery
            </p>
          </motion.div>
          
          <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-md p-6 mb-8">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-grow relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={handleChange}
                  placeholder="Enter order number (e.g., AXE-123456)"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                />
              </div>
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`py-3 px-6 bg-red-600 text-white font-medium rounded-lg shadow-sm hover:bg-red-700 transition-colors ${
                  isLoading ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isLoading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : 'Track Order'}
              </motion.button>
            </form>
          </motion.div>
          
          {orderDetails && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Order Progress */}
              <motion.div 
                variants={itemVariants}
                className="bg-white rounded-xl shadow-md overflow-hidden mb-8"
              >
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-semibold text-gray-800">Order Status</h2>
                </div>
                
                <div className="p-6">
                  <div className="relative">
                    {/* Progress bar */}
                    <div className="absolute top-5 left-5 h-0.5 bg-gray-200" style={{ width: 'calc(100% - 40px)' }}></div>
                    <div className="absolute top-5 left-5 h-0.5 bg-red-600" style={{ width: `calc(${(currentStep / (steps.length - 1)) * 100}% - 40px)` }}></div>
                    
                    {/* Steps */}
                    <div className="flex justify-between relative">
                      {steps.map((step, index) => (
                        <div key={step.id} className={`flex flex-col items-center ${index > currentStep ? 'opacity-50' : ''}`}>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                            index <= currentStep ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-400'
                          }`}>
                            {step.icon}
                          </div>
                          <p className="mt-2 text-xs text-center text-gray-600 max-w-[70px]">{step.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Estimated delivery time */}
                  <div className="mt-8 bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-600">
                      <span className="font-medium">Estimated Delivery:</span>{' '}
                      {orderDetails.estimatedDeliveryTime
                        ? new Date(orderDetails.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Not available'}
                    </p>
                  </div>
                </div>
              </motion.div>
              
              {/* Order Details */}
              <motion.div 
                variants={itemVariants}
                className="bg-white rounded-xl shadow-md overflow-hidden"
              >
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-semibold text-gray-800">Order Details</h2>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <p className="text-sm text-gray-500">Order Number</p>
                      <p className="font-medium">{orderDetails.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Order Date</p>
                      <p className="font-medium">
                        {new Date(orderDetails.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Amount</p>
                      <p className="font-medium">{formatCurrency(orderDetails.total, currency?.code)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment Status</p>
                      <p className="font-medium capitalize">{orderDetails.paymentStatus}</p>
                    </div>
                  </div>
                  
                  {/* Order Items */}
                  <div className="mt-6">
                    <h3 className="text-gray-700 font-medium mb-2">Items</h3>
                    <div className="divide-y divide-gray-100">
                      {orderDetails.items?.map((item, index) => (
                        <div key={index} className="py-3 flex justify-between">
                          <div>
                            <p className="text-gray-800">{item.quantity}x {item.name}</p>
                            <p className="text-sm text-gray-500">
                              {item.size.charAt(0).toUpperCase() + item.size.slice(1)}
                              {item.customizations?.length > 0 && `, ${item.customizations.map(c => c.name).join(', ')}`}
                            </p>
                          </div>
                          <span className="font-medium text-gray-800">
                            {formatCurrency(item.totalPrice, currency?.code)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Contact Info */}
                  <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                    <h3 className="text-gray-700 font-medium mb-2">Need Help?</h3>
                    <p className="text-gray-600 mb-1">Call us at: <a href="tel:+2349067160056" className="text-red-600">+234 906 716 0056</a></p>
                    <p className="text-gray-600">Email: <a href="mailto:Axeup24@gmail.com" className="text-red-600">Axeup24@gmail.com</a></p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default TrackOrderPage;