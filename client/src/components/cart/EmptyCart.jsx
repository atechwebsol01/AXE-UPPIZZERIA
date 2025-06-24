// client/src/components/cart/EmptyCart.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaShoppingCart } from 'react-icons/fa';

const EmptyCart = ({ onClose }) => {
  const containerVariants = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: 0.3
      }
    }
  };
  
  const iconVariants = {
    animate: {
      y: [0, -10, 0],
      transition: {
        repeat: Infinity,
        repeatType: "reverse",
        duration: 1
      }
    }
  };
  
  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="text-center px-4 py-10"
    >
      <motion.div
        variants={iconVariants}
        animate="animate"
        className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-6"
      >
        <FaShoppingCart size={32} />
      </motion.div>
      
      <h3 className="text-xl font-bold text-gray-800 mb-2">Your cart is empty</h3>
      <p className="text-gray-600 mb-6">
        Looks like you haven't added any items to your cart yet.
      </p>
      
      <Link to="/menu" onClick={onClose}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
        >
          Browse Menu
        </motion.button>
      </Link>
    </motion.div>
  );
};

export default EmptyCart;