// client/src/components/cart/RecentlyViewedItems.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import MenuItem from '../menu/MenuItem';

const RecentlyViewedItems = () => {
  const { recentlyViewed } = useSelector(state => state.menu);
  
  if (!recentlyViewed || recentlyViewed.length === 0) {
    return null;
  }
  
  // Animation variants
  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3
      }
    }
  };
  
  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">Recently Viewed</h2>
        <Link to="/menu" className="text-red-600 hover:text-red-700 text-sm font-medium">
          View All
        </Link>
      </div>
      
      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
      >
        {recentlyViewed.slice(0, 4).map((item) => (
          <motion.div
            key={item.id}
            variants={itemVariants}
          >
            <MenuItem item={item} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default RecentlyViewedItems;