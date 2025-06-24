// client/src/redux/slices/themeSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  darkMode: false,
  colorScheme: 'red' // Default color scheme
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    setColorScheme: (state, action) => {
      state.colorScheme = action.payload;
    }
  }
});

export const { toggleDarkMode, setColorScheme } = themeSlice.actions;

export default themeSlice.reducer;