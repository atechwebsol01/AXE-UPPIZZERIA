// client/src/hooks/useFavorites.js
import { useState, useEffect } from 'react';
import api from '../services/api';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';

/**
 * Custom hook for favorites functionality
 * @returns {Object} - Favorites related methods and state
 */
const useFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user } = useSelector(state => state.auth);
  
  // Fetch user favorites when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchFavorites();
    }
  }, [isAuthenticated, user]);
  
  // Fetch favorites from API
  const fetchFavorites = async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      const response = await api.get('/users/favorites');
      
      if (response.data.success) {
        setFavorites(response.data.data);
      } else {
        console.error('Failed to fetch favorites:', response.data.message);
      }
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Add item to favorites
  const addToFavorites = async (itemId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add favorites');
      return false;
    }
    
    setLoading(true);
    try {
      const response = await api.post('/users/favorites', { itemId });
      
      if (response.data.success) {
        setFavorites(prevFavorites => [...prevFavorites, response.data.data]);
        toast.success('Added to favorites');
        return true;
      } else {
        toast.error(response.data.message || 'Failed to add to favorites');
        return false;
      }
    } catch (error) {
      toast.error('Failed to add to favorites. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // Remove item from favorites
  const removeFromFavorites = async (itemId) => {
    if (!isAuthenticated) return false;
    
    setLoading(true);
    try {
      const response = await api.delete(`/users/favorites/${itemId}`);
      
      if (response.data.success) {
        setFavorites(prevFavorites => 
          prevFavorites.filter(item => item._id !== itemId)
        );
        toast.success('Removed from favorites');
        return true;
      } else {
        toast.error(response.data.message || 'Failed to remove from favorites');
        return false;
      }
    } catch (error) {
      toast.error('Failed to remove from favorites. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // Check if item is in favorites
  const isFavorite = (itemId) => {
    return favorites.some(item => item._id === itemId);
  };
  
  // Toggle favorite status
  const toggleFavorite = async (itemId) => {
    if (isFavorite(itemId)) {
      return await removeFromFavorites(itemId);
    } else {
      return await addToFavorites(itemId);
    }
  };
  
  return {
    favorites,
    loading,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    toggleFavorite,
    refreshFavorites: fetchFavorites
  };
};

export default useFavorites;