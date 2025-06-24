import React from 'react';
import { motion } from 'framer-motion';

const CheckoutPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-gray-50 py-12"
    >
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">Checkout</h1>
        <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
          <p className="text-center text-gray-600">Checkout functionality will be implemented here.</p>
        </div>
      </div>
    </motion.div>
  );
};

export default CheckoutPage;