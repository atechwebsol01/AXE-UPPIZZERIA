// client/src/hooks/useCart.js
import { useSelector, useDispatch } from 'react-redux';
import { addToCart, removeFromCart, updateQuantity, clearCart } from '../redux/slices/cartSlice';
import { toast } from 'react-hot-toast';

/**
 * Custom hook for cart operations
 * @returns {Object} - Cart related methods
 */
const useCart = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector(state => state.cart);
  
  // Calculate cart totals
  const cartTotal = items.reduce((total, item) => total + item.totalPrice, 0);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  
  // Add item to cart
  const addItem = (item) => {
    dispatch(addToCart(item));
    toast.success(`Added ${item.name} to cart!`);
  };
  
  // Remove item from cart
  const removeItem = (itemId) => {
    dispatch(removeFromCart(itemId));
    toast.success('Item removed from cart');
  };
  
  // Update item quantity
  const updateItemQuantity = (itemId, quantity) => {
    if (quantity >= 1 && quantity <= 10) {
      dispatch(updateQuantity({ id: itemId, quantity }));
    }
  };
  
  // Clear cart
  const emptyCart = () => {
    dispatch(clearCart());
    toast.success('Cart cleared');
  };
  
  // Check if item is in cart
  const isItemInCart = (itemId) => {
    return items.some(item => item.id === itemId);
  };
  
  // Get item from cart
  const getCartItem = (itemId) => {
    return items.find(item => item.id === itemId);
  };
  
  return {
    items,
    loading,
    cartTotal,
    itemCount,
    addItem,
    removeItem,
    updateItemQuantity,
    emptyCart,
    isItemInCart,
    getCartItem
  };
};

export default useCart;