// client/src/context/ThemeContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [colorScheme, setColorScheme] = useState('red'); // Default color scheme

  // Initialize theme from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const savedColorScheme = localStorage.getItem('colorScheme') || 'red';
    
    setDarkMode(savedDarkMode);
    setColorScheme(savedColorScheme);
    
    // Apply initial theme to document
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Set color scheme
  const changeColorScheme = (scheme) => {
    setColorScheme(scheme);
    localStorage.setItem('colorScheme', scheme);
    
    // Remove previous color scheme classes
    const root = document.documentElement;
    ['red', 'blue', 'green', 'purple', 'orange'].forEach(color => {
      root.classList.remove(`theme-${color}`);
    });
    
    // Add new color scheme class
    root.classList.add(`theme-${scheme}`);
  };

  return (
    <ThemeContext.Provider
      value={{
        darkMode,
        colorScheme,
        toggleDarkMode,
        changeColorScheme
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};