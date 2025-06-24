// client/src/hooks/useOnClickOutside.js
import { useEffect } from 'react';

/**
 * Custom hook for detecting clicks outside an element
 * @param {React.RefObject} ref - Reference to the element
 * @param {Function} handler - Function to call when clicked outside
 */
const useOnClickOutside = (ref, handler) => {
  useEffect(() => {
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event);
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
};

export default useOnClickOutside;