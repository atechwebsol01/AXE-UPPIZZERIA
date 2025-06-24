// client/src/redux/slices/currencySlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  current: {
    code: 'NGN',
    symbol: '₦',
    exchangeRate: 1,
    flag: '🇳🇬'
  },
  availableCurrencies: [
    { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', flag: '🇳🇬' },
    { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
    { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧' },
    { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺' },
    { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi', flag: '🇬🇭' },
    { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', flag: '🇰🇪' },
    { code: 'ZAR', symbol: 'R', name: 'South African Rand', flag: '🇿🇦' },
  ]
};

const currencySlice = createSlice({
  name: 'currency',
  initialState,
  reducers: {
    setCurrency: (state, action) => {
      state.current = action.payload;
    },
    updateExchangeRates: (state, action) => {
      const rates = action.payload;
      state.availableCurrencies = state.availableCurrencies.map(currency => ({
        ...currency,
        exchangeRate: rates[currency.code] || 1
      }));
      
      // Update current currency exchange rate
      if (state.current && rates[state.current.code]) {
        state.current.exchangeRate = rates[state.current.code];
      }
    }
  }
});

export const { setCurrency, updateExchangeRates } = currencySlice.actions;

export default currencySlice.reducer;