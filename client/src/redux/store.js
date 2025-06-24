// client/src/redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import themeReducer from './slices/themeSlice';

// Import reducers
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import menuReducer from './slices/menuSlice';
import currencyReducer from './slices/currencySlice';
import adminReducer from './slices/adminSlice';

// Configure persist for cart
const cartPersistConfig = {
  key: 'cart',
  storage,
  whitelist: ['items']
};

// Configure persist for currency
const currencyPersistConfig = {
  key: 'currency',
  storage,
  whitelist: ['current']
};

// Configure persist for menu
const menuPersistConfig = {
  key: 'menu',
  storage,
  whitelist: ['recentlyViewed']
};

// Add theme persistence config
const themePersistConfig = {
  key: 'theme',
  storage,
  whitelist: ['darkMode', 'colorScheme']
};

// Configure store
// Store configuration
export const store = configureStore({
  reducer: {
    admin: adminReducer,
    auth: authReducer,
    cart: persistReducer(cartPersistConfig, cartReducer),
    menu: persistReducer(menuPersistConfig, menuReducer),
    currency: persistReducer(currencyPersistConfig, currencyReducer),
    theme: persistReducer(themePersistConfig, themeReducer), // Add this line
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Configure persistor
export const persistor = persistStore(store);

export default store;