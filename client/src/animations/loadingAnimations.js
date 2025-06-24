// client/src/animations/loadingAnimations.js
import React from 'react';
import { motion } from 'framer-motion';
import { loadingVariants, pizzaSpinVariants } from './variants';
import pizzaIcon from '../assets/images/pizza-icon.svg';

// Simple loading spinner
export const LoadingSpinner = ({ size = 40, color = '#DC2626' }) => {
  return (
    <motion.div
      variants={loadingVariants}
      animate="animate"
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: `4px solid rgba(0, 0, 0, 0.1)`,
        borderTopColor: color,
        borderLeftColor: color
      }}
    />
  );
};

// Pizza spinning loader
export const PizzaLoader = ({ size = 60 }) => {
  return (
    <motion.div
      variants={pizzaSpinVariants}
      animate="animate"
      style={{
        width: size,
        height: size
      }}
    >
      <img src={pizzaIcon} alt="Loading" className="w-full h-full" />
    </motion.div>
  );
};

// Pulsating dots for order status
export const PulsatingDots = ({ color = '#DC2626' }) => {
  const dotVariants = {
    animate: (i) => ({
      scale: [1, 1.5, 1],
      transition: {
        delay: i * 0.2,
        repeat: Infinity,
        duration: 0.8,
        repeatType: 'loop'
      }
    })
  };

  return (
    <div className="flex space-x-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          custom={i}
          variants={dotVariants}
          animate="animate"
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: color
          }}
        />
      ))}
    </div>
  );
};

// Progress bar for checkout steps
export const StepProgressBar = ({ currentStep, totalSteps }) => {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="h-full bg-red-600 rounded-full"
      />
    </div>
  );
};

// Pizza delivery animation
export const DeliveryAnimation = ({ size = 100 }) => {
  const containerVariants = {
    animate: {
      x: [-100, window.innerWidth + 100],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const wheelVariants = {
    animate: {
      rotate: 360,
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  return (
    <div className="relative h-20 w-full overflow-hidden">
      <motion.div
        variants={containerVariants}
        animate="animate"
        className="absolute"
        style={{ top: 0 }}
      >
        <div className="relative" style={{ width: size, height: size / 2 }}>
          {/* Delivery scooter SVG */}
          <svg viewBox="0 0 100 50" width={size} height={size / 2}>
            <g fill="#DC2626">
              <rect x="10" y="30" width="60" height="15" rx="5" />
              <rect x="60" y="25" width="30" height="20" rx="5" />
              <rect x="85" y="35" width="5" height="10" rx="2" />
            </g>
            <g fill="#FFFFFF">
              <rect x="65" y="30" width="20" height="10" rx="2" />
            </g>
            <g fill="#333333">
              <motion.circle variants={wheelVariants} animate="animate" cx="20" cy="45" r="5" />
              <motion.circle variants={wheelVariants} animate="animate" cx="80" cy="45" r="5" />
            </g>
          </svg>
          
          {/* Pizza box */}
          <div className="absolute top-0 right-12 bg-yellow-500 w-10 h-10 rounded-sm transform -rotate-6" />
        </div>
      </motion.div>
    </div>
  );
};

// Skeleton loader for menu items
export const MenuItemSkeleton = () => {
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
    <motion.div
      variants={pulseVariants}
      animate="animate"
      className="bg-white rounded-xl overflow-hidden shadow-md h-full flex flex-col"
    >
      <div className="h-48 bg-gray-200" />
      <div className="p-4 flex-grow">
        <div className="h-6 w-3/4 bg-gray-200 rounded mb-2" />
        <div className="h-4 w-1/3 bg-gray-200 rounded mb-3" />
        <div className="h-4 w-full bg-gray-200 rounded mb-4" />
        <div className="flex flex-wrap gap-1 mb-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-5 w-16 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
      <div className="p-4 border-t border-gray-100">
        <div className="h-10 w-full bg-gray-200 rounded-lg" />
      </div>
    </motion.div>
  );
};

// Order processing animation
export const OrderProcessingAnimation = () => {
  const containerVariants = {
    animate: {
      transition: {
        staggerChildren: 0.3,
        repeat: Infinity,
        repeatType: "loop",
        repeatDelay: 1
      }
    }
  };

  const itemVariants = {
    initial: { y: 0, opacity: 0.2 },
    animate: {
      y: [-20, 0],
      opacity: [1, 0.2],
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  const items = [
    { icon: "🍕", label: "Preparing" },
    { icon: "👨‍🍳", label: "Cooking" },
    { icon: "📦", label: "Packaging" },
    { icon: "🛵", label: "Delivering" }
  ];

  return (
    <motion.div
      variants={containerVariants}
      animate="animate"
      className="flex justify-center space-x-8"
    >
      {items.map((item, index) => (
        <motion.div
          key={index}
          variants={itemVariants}
          initial="initial"
          className="flex flex-col items-center"
        >
          <div className="text-4xl mb-2">{item.icon}</div>
          <div className="text-sm font-medium text-gray-600">{item.label}</div>
        </motion.div>
      ))}
    </motion.div>
  );
};