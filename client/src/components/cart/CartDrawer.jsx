// client/src/components/cart/CartDrawer.jsx
import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { removeFromCart, updateQuantity } from '../../redux/slices/cartSlice';
import { drawerVariants, fadeVariants } from '../../animations/variants';
import { formatCurrency } from '../../utils/formatCurrency';
import CartItem from './CartItem';
import EmptyCart from './EmptyCart';

const CartDrawer = ({ onClose }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector(state => state.cart.items);
  const currency = useSelector(state => state.currency.current);
  
  // Calculate cart totals
  const subtotal = cartItems.reduce((total, item) => total + item.totalPrice, 0);
  const deliveryFee = subtotal > 0 ? 1000 : 0; // 1000 Naira delivery fee
  const total = subtotal + deliveryFee;
  
  // Handle remove item from cart
  const handleRemoveItem = (itemId) => {
    dispatch(removeFromCart(itemId));
  };
  
  // Handle update quantity
  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= 10) {
      dispatch(updateQuantity({ id: itemId, quantity: newQuantity }));
    }
  };
  
  // Prevent body scrolling when drawer is open
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);
  
  return (
    <>
      {/* Backdrop */}
      <motion.div
        variants={fadeVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        onClick={onClose}
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
      />
      
      {/* Drawer */}
      <motion.div
        variants={drawerVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="fixed top-0 right-0 bottom-0 w-full sm:w-96 bg-white shadow-xl z-50 flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Your Cart</h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
          >
            <FaTimes />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-grow overflow-y-auto p-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center">
              <EmptyCart onClose={onClose} />
            </div>
          ) : (
            <FramerPresence>
              {cartItems.map(item => (
                <CartItem
                  key={item.id}
                  item={item}
                  onRemove={handleRemoveItem}
                  onUpdateQuantity={handleUpdateQuantity}
                />
              ))}
            </FramerPresence>
          )}
        </div>
        
        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-gray-200">
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal, currency?.code)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span>{formatCurrency(deliveryFee, currency?.code)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-red-600">{formatCurrency(total, currency?.code)}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <Link to="/cart" onClick={onClose}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 px-4 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  Checkout
                </motion.button>
              </Link>
              
              <button
                onClick={onClose}
                className="w-full py-3 px-4 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
};

export default CartDrawer;



