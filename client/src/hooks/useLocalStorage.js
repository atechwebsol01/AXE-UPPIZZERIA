// client/src/hooks/useLocalStorage.js
import { useState, useEffect } from 'react';

/**
 * Custom hook for managing state with localStorage
 * @param {string} key - The localStorage key
 * @param {*} initialValue - Initial value if key doesn't exist in localStorage
 * @returns {Array} - [storedValue, setValue] pair
 */
const useLocalStorage = (key, initialValue) => {
  // Get stored value from localStorage or use initialValue
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  // Update localStorage when storedValue changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

export default useLocalStorage;