import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaSearch } from 'react-icons/fa';

const NotFoundPage = () => {
  // Animation variants
  const containerVariants = {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: { duration: 0.3, staggerChildren: 0.2 }
    }
  };
  
  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="container mx-auto px-4 text-center">
        <motion.div
          variants={containerVariants}
          initial="initial"
          animate="animate"
          className="max-w-2xl mx-auto"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <h1 className="text-9xl font-bold text-red-600">404</h1>
          </motion.div>
          
          <motion.div variants={itemVariants} className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
              Page Not Found
            </h2>
            <p className="text-gray-600">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </motion.div>
          
          <motion.div 
            variants={itemVariants}
            className="flex flex-col md:flex-row items-center justify-center gap-4"
          >
            <Link to="/">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-red-600 text-white py-3 px-6 rounded-lg font-medium flex items-center justify-center w-full md:w-auto"
              >
                <FaHome className="mr-2" />
                Back to Home
              </motion.button>
            </Link>
            
            <Link to="/menu">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white border border-red-600 text-red-600 py-3 px-6 rounded-lg font-medium flex items-center justify-center w-full md:w-auto"
              >
                <FaSearch className="mr-2" />
                Browse our Menu
              </motion.button>
            </Link>
          </motion.div>
          
          <motion.div 
            variants={itemVariants}
            className="mt-12"
          >
            <img 
              src="/images/pizza-slice.svg" 
              alt="Pizza Slice" 
              className="h-32 mx-auto opacity-20"
            />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default NotFoundPage;