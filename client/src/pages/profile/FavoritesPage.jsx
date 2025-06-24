import React from 'react';
import { motion } from 'framer-motion';

const FavoritesPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-gray-50 py-12"
    >
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p>Favorite menu items will be displayed here.</p>
        </div>
      </div>
    </motion.div>
  );
};

export default FavoritesPage;