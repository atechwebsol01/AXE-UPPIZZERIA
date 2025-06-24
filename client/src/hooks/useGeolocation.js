// client/src/hooks/useGeolocation.js
import { useState, useEffect } from 'react';

/**
 * Custom hook for getting user geolocation
 * @returns {Object} - { location, error, loading }
 */
const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  }, []);

  // Get nearest store based on coordinates
  const getNearestStore = async () => {
    if (!location) return null;
    
    try {
      const response = await fetch(`/api/stores/nearest?lat=${location.latitude}&lng=${location.longitude}`);
      const data = await response.json();
      
      if (data.success) {
        return data.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching nearest store:', error);
      return null;
    }
  };

  // Get address from coordinates (reverse geocoding)
  const getAddressFromCoords = async () => {
    if (!location) return null;
    
    try {
      const response = await fetch(`/api/geocode/reverse?lat=${location.latitude}&lng=${location.longitude}`);
      const data = await response.json();
      
      if (data.success) {
        return data.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching address:', error);
      return null;
    }
  };

  return { location, error, loading, getNearestStore, getAddressFromCoords };
};

export default useGeolocation;
