// client/src/components/sections/PopularItems.jsx
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchPopularItems } from '../../redux/slices/menuSlice';
import MenuItem from '../menu/MenuItem';
import { MenuItemSkeleton } from '../../animations/loadingAnimations';

const PopularItems = () => {
  const dispatch = useDispatch();
  const { popularItems, loading } = useSelector(state => state.menu);
  
  useEffect(() => {
    dispatch(fetchPopularItems());
  }, [dispatch]);
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  };
  
  const renderSkeletons = () => {
    return Array(4)
      .fill()
      .map((_, index) => (
        <MenuItemSkeleton key={index} />
      ));
  };
  
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      {loading
        ? renderSkeletons()
        : popularItems.map(item => (
            <motion.div key={item.id} variants={itemVariants}>
              <MenuItem item={item} />
            </motion.div>
          ))}
    </motion.div>
  );
};

export default PopularItems;