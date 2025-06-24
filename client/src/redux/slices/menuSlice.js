// client/src/redux/slices/menuSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getAllMenuItems, getMenuItem, getPopularItems, getMenuByCategory } from '../../services/menuService';

// Async thunks
export const fetchMenu = createAsyncThunk(
  'menu/fetchMenu',
  async (_, { rejectWithValue }) => {
    try {
      const items = await getAllMenuItems();
      if (!items) {
        return rejectWithValue('Failed to fetch menu');
      }
      return items;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch menu');
    }
  }
);

export const fetchMenuItem = createAsyncThunk(
  'menu/fetchMenuItem',
  async (itemId, { rejectWithValue }) => {
    try {
      const item = await getMenuItem(itemId);
      if (!item) {
        return rejectWithValue('Failed to fetch menu item');
      }
      return item;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch menu item');
    }
  }
);

export const fetchPopularItems = createAsyncThunk(
  'menu/fetchPopularItems',
  async (_, { rejectWithValue }) => {
    try {
      const items = await getPopularItems();
      if (!items) {
        return rejectWithValue('Failed to fetch popular items');
      }
      return items;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch popular items');
    }
  }
);

export const fetchMenuByCategory = createAsyncThunk(
  'menu/fetchMenuByCategory',
  async (category, { rejectWithValue }) => {
    try {
      const items = await getMenuByCategory(category);
      if (!items) {
        return rejectWithValue('Failed to fetch category items');
      }
      return items;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch category items');
    }
  }
);

const initialState = {
  items: [],
  popularItems: [],
  categoryItems: {},
  selectedItem: null,
  recentlyViewed: [],
  categories: ['all', 'pizza', 'sides', 'drinks', 'desserts'],
  loading: false,
  error: null
};

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
      
      // Add to recently viewed
      if (action.payload) {
        // Remove if already in recently viewed
        state.recentlyViewed = state.recentlyViewed.filter(
          item => item.id !== action.payload.id
        );
        
        // Add to beginning of array
        state.recentlyViewed.unshift(action.payload);
        
        // Keep only last 10 items
        if (state.recentlyViewed.length > 10) {
          state.recentlyViewed = state.recentlyViewed.slice(0, 10);
        }
      }
    },
    clearSelectedItem: (state) => {
      state.selectedItem = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchMenu
      .addCase(fetchMenu.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
        state.error = null;
      })
      .addCase(fetchMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // fetchMenuItem
      .addCase(fetchMenuItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuItem.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedItem = action.payload;
        
        // Add to recently viewed
        if (action.payload) {
          state.recentlyViewed = state.recentlyViewed.filter(
            item => item.id !== action.payload.id
          );
          state.recentlyViewed.unshift(action.payload);
          if (state.recentlyViewed.length > 10) {
            state.recentlyViewed = state.recentlyViewed.slice(0, 10);
          }
        }
      })
      .addCase(fetchMenuItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // fetchPopularItems
      .addCase(fetchPopularItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPopularItems.fulfilled, (state, action) => {
        state.loading = false;
        state.popularItems = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchPopularItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // fetchMenuByCategory
      .addCase(fetchMenuByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuByCategory.fulfilled, (state, action) => {
        state.loading = false;
        const items = Array.isArray(action.payload) ? action.payload : [];
        state.categoryItems[action.meta.arg] = items;
      })
      .addCase(fetchMenuByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const {
  setSelectedItem,
  clearSelectedItem,
  setLoading,
  setError
} = menuSlice.actions;

export default menuSlice.reducer;