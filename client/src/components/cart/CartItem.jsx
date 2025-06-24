// client/src/components/cart/CartItem.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { FaMinus, FaPlus, FaTrash } from 'react-icons/fa';
import { cartItemVariants } from '../../animations/variants';
import { formatCurrency } from '../../utils/formatCurrency';
import { useSelector } from 'react-redux';

const CartItem = ({ item, onRemove, onUpdateQuantity }) => {
  const currency = useSelector(state => state.currency.current);
  
  return (
    <motion.div
      layout
      variants={cartItemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex items-center py-4 border-b border-gray-100"
    >
      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
        <img 
          src={item.image} 
          alt={item.name} 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="ml-4 flex-grow">
        <h3 className="text-base font-medium text-gray-800">{item.name}</h3>
        <p className="text-xs text-gray-500">
          Size: {item.size.charAt(0).toUpperCase() + item.size.slice(1)}
        </p>
        
        {item.customizations && item.customizations.length > 0 && (
          <p className="text-xs text-gray-500">
            {item.customizations.map(c => c.name).join(', ')}
          </p>
        )}
        
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="px-2 py-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaMinus size={10} />
            </button>
            <span className="px-2 py-1 text-sm font-medium text-gray-700">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= 10}
              className="px-2 py-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaPlus size={10} />
            </button>
          </div>
          
          <span className="font-medium text-gray-800">
            {formatCurrency(item.totalPrice, currency?.code)}
          </span>
        </div>
      </div>
      
      <button
        onClick={() => onRemove(item.id)}
        className="ml-2 p-2 text-gray-400 hover:text-red-600 rounded-full"
      >
        <FaTrash size={14} />
      </button>
    </motion.div>
  );
};

export default CartItem;