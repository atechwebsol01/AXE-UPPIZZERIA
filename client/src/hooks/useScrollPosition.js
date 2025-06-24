// client/src/hooks/useScrollPosition.js
import { useState, useEffect } from 'react';

/**
 * Custom hook for tracking scroll position
 * @returns {Object} - { scrollX, scrollY }
 */
const useScrollPosition = () => {
  const [scrollPosition, setScrollPosition] = useState({
    scrollX: 0,
    scrollY: 0
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrollPosition({
        scrollX: window.scrollX,
        scrollY: window.scrollY
      });
    };

    // Add event listener
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Call handler once to update position on mount
    handleScroll();

    // Clean up
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return scrollPosition;
};

export default useScrollPosition;