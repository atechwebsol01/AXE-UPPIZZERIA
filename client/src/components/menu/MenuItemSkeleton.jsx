import React from 'react';
import { motion } from 'framer-motion';

const MenuItemSkeleton = () => {
  const pulseVariants = {
    animate: {
      opacity: [0.3, 0.6, 0.3],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <motion.div
        variants={pulseVariants}
        animate="animate"
        className="aspect-[4/3] bg-gray-200"
      />
      <div className="p-4">
        <motion.div
          variants={pulseVariants}
          animate="animate"
          className="h-6 bg-gray-200 rounded-md mb-2 w-3/4"
        />
        <motion.div
          variants={pulseVariants}
          animate="animate"
          className="h-4 bg-gray-200 rounded-md mb-4 w-1/2"
        />
        <motion.div
          variants={pulseVariants}
          animate="animate"
          className="h-8 bg-gray-200 rounded-full w-full"
        />
      </div>
    </div>
  );
};

export default MenuItemSkeleton;
