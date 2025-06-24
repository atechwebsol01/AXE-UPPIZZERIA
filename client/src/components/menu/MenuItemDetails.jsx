import React from 'react';
import { motion } from 'framer-motion';
import { FaTimes, FaLeaf, FaPepperHot } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';

const MenuItemDetails = ({ item, onClose, userCurrency = 'NGN' }) => {
  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  };

  const modalVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: 'spring',
        damping: 25,
        stiffness: 500
      }
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-xl shadow-xl overflow-hidden max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        variants={modalVariants}
        onClick={e => e.stopPropagation()}
      >
        {/* Header Image */}
        <div className="relative h-64">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition-colors"
          >
            <FaTimes className="text-gray-600 text-xl" />
          </button>
        </div>

        <div className="p-6">
          {/* Title and Badges */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{item.name}</h2>
              <p className="text-gray-600 mt-1">{item.description}</p>
            </div>
            <div className="flex gap-2">
              {item.isVegetarian && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <FaLeaf className="mr-1" /> Veg
                </span>
              )}
              {item.isSpicy && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                  <FaPepperHot className="mr-1" /> Spicy
                </span>
              )}
            </div>
          </div>

          {/* Nutritional Info */}
          {item.nutritionalInfo && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Nutritional Information</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{item.nutritionalInfo.calories}</div>
                  <div className="text-sm text-gray-600">Calories</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{item.nutritionalInfo.protein}g</div>
                  <div className="text-sm text-gray-600">Protein</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{item.nutritionalInfo.carbs}g</div>
                  <div className="text-sm text-gray-600">Carbs</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{item.nutritionalInfo.fat}g</div>
                  <div className="text-sm text-gray-600">Fat</div>
                </div>
              </div>
              {item.nutritionalInfo.allergens?.length > 0 && (
                <div className="mt-3">
                  <span className="text-sm font-medium text-gray-600">Allergens: </span>
                  <span className="text-sm text-gray-600">
                    {item.nutritionalInfo.allergens.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Ingredients */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Ingredients</h3>
            <div className="flex flex-wrap gap-2">
              {item.ingredients.map((ingredient, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          </div>

          {/* Customization Options */}
          {item.customizationOptions?.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Customization Options</h3>
              <div className="space-y-2">
                {item.customizationOptions.map((option, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <div className="font-medium text-gray-800">{option.name}</div>
                      <div className="text-sm text-gray-600 capitalize">{option.type}</div>
                    </div>
                    <div className="font-medium text-red-600">
                      {option.price === 0 ? 'Free' : formatCurrency(option.price, userCurrency)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preparation Time */}
          {item.preparationTime && (
            <div className="text-sm text-gray-600">
              Estimated preparation time: {item.preparationTime} minutes
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MenuItemDetails;
