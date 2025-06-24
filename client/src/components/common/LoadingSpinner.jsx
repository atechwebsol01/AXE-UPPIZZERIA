import React from 'react';
import { motion } from 'framer-motion';

const LoadingSpinner = ({ size = 40, color = '#DC2626' }) => {
  return (
    <div className="flex items-center justify-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: `4px solid rgba(0, 0, 0, 0.1)`,
          borderTopColor: color,
          borderLeftColor: color
        }}
      />
    </div>
  );
};

export default LoadingSpinner;