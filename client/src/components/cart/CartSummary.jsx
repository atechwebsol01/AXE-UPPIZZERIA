// client/src/components/cart/CartSummary.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/formatCurrency';

const CartSummary = ({ showCheckoutButton = true }) => {
  const { items } = useSelector(state => state.cart);
  const currency = useSelector(state => state.currency.current);
  
  // Calculate cart totals
  const subtotal = items.reduce((total, item) => total + item.totalPrice, 0);
  const deliveryFee = subtotal > 0 ? 1000 : 0; // 1000 Naira delivery fee
  const discount = 0; // Would be calculated based on applied promo codes
  const total = subtotal + deliveryFee - discount;
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Order Summary</h2>
      
      {items.length > 0 ? (
        <>
          <div className="max-h-60 overflow-y-auto mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between py-2 border-b border-gray-100">
                <div className="flex items-center">
                  <span className="font-medium text-gray-700">{item.quantity}x</span>
                  <div className="ml-2">
                    <p className="text-sm font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.size.charAt(0).toUpperCase() + item.size.slice(1)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-800">
                  {formatCurrency(item.totalPrice, currency?.code)}
                </span>
              </div>
            ))}
          </div>
          
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium text-gray-800">{formatCurrency(subtotal, currency?.code)}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Delivery Fee</span>
              <span className="font-medium text-gray-800">{formatCurrency(deliveryFee, currency?.code)}</span>
            </div>
            
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green-600">Discount</span>
                <span className="font-medium text-green-600">-{formatCurrency(discount, currency?.code)}</span>
              </div>
            )}
            
            <div className="flex justify-between text-base pt-2 border-t border-gray-200">
              <span className="font-semibold text-gray-800">Total</span>
              <span className="font-bold text-red-600">{formatCurrency(total, currency?.code)}</span>
            </div>
          </div>
          
          {showCheckoutButton && (
            <Link to="/checkout">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 px-4 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                Proceed to Checkout
              </motion.button>
            </Link>
          )}
        </>
      ) : (
        <div className="text-center py-6">
          <p className="text-gray-600 mb-4">Your cart is empty</p>
          <Link to="/menu">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="py-2 px-4 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              Browse Menu
            </motion.button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default CartSummary;