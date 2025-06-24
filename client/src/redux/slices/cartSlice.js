// client/src/redux/slices/cartSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  loading: false,
  error: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const newItem = action.payload;
      const existingItemIndex = state.items.findIndex(
        item => item.id === newItem.id && item.size === newItem.size &&
               JSON.stringify(item.customizations || []) === JSON.stringify(newItem.customizations || [])
      );
      
      if (existingItemIndex !== -1) {
        // Item exists, update quantity
        const updatedQuantity = state.items[existingItemIndex].quantity + newItem.quantity;
        state.items[existingItemIndex].quantity = Math.min(updatedQuantity, 10); // Maximum 10 of same item
        state.items[existingItemIndex].totalPrice = 
          state.items[existingItemIndex].selectedPrice * state.items[existingItemIndex].quantity;
      } else {
        // Add new item
        state.items.push(newItem);
      }
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const itemIndex = state.items.findIndex(item => item.id === id);
      
      if (itemIndex !== -1) {
        state.items[itemIndex].quantity = quantity;
        state.items[itemIndex].totalPrice = 
          state.items[itemIndex].selectedPrice * quantity;
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    updateCartItem: (state, action) => {
      const { id, updates } = action.payload;
      const itemIndex = state.items.findIndex(item => item.id === id);
      
      if (itemIndex !== -1) {
        state.items[itemIndex] = {
          ...state.items[itemIndex],
          ...updates,
          totalPrice: updates.selectedPrice 
            ? updates.selectedPrice * (updates.quantity || state.items[itemIndex].quantity)
            : state.items[itemIndex].selectedPrice * (updates.quantity || state.items[itemIndex].quantity)
        };
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    }
  }
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  updateCartItem,
  clearCart,
  setLoading,
  setError
} = cartSlice.actions;

export default cartSlice.reducer;