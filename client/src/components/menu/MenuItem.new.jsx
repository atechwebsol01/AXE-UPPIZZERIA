import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { FaPlus, FaMinus, FaShoppingCart } from 'react-icons/fa';
import { MdFavorite, MdFavoriteBorder } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '../../utils/formatCurrency';

const MenuItem = ({ item: rawItem, userCurrency = 'NGN' }) => {
  const dispatch = useDispatch();
  
  // Set default values for missing properties
  const item = {
    ...rawItem,
    name: rawItem?.name || 'Untitled Item',
    description: rawItem?.description || '',
    category: rawItem?.category || 'other',
    prices: rawItem?.prices || {},
    ingredients: Array.isArray(rawItem?.ingredients) ? rawItem.ingredients : [],
    image: rawItem?.image || '/images/menu-pizza.svg',
    isNew: !!rawItem?.isNew,
    isPopular: !!rawItem?.isPopular
  };

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(item.category === 'pizza' ? 'medium' : 'regular');
  const [isFavorite, setIsFavorite] = useState(false);

  // Calculate the price based on selected size
  const calculatePrice = () => {
    try {
      if (!item.prices || typeof item.prices !== 'object') {
        return 0;
      }
      if (item.category === 'pizza') {
        return item.prices[size] || item.prices.medium || Object.values(item.prices)[0] || 0;
      }
      return item.prices.regular || Object.values(item.prices)[0] || 0;
    } catch (error) {
      console.error('Error calculating price:', error);
      return 0;
    }
  };

  // Handle increment/decrement quantity
  const incrementQuantity = () => setQuantity(prev => Math.min(prev + 1, 10));
  const decrementQuantity = () => setQuantity(prev => Math.max(prev - 1, 1));

  // Handle add to cart
  const handleAddToCart = () => {
    const itemToAdd = {
      ...item,
      quantity,
      size: item.category === 'pizza' ? size : 'regular',
      selectedPrice: calculatePrice(),
      totalPrice: calculatePrice() * quantity
    };
    
    dispatch(addToCart(itemToAdd));
    toast.success(`Added ${quantity} ${item.name} to cart!`);
    setQuantity(1);
  };

  // Toggle favorite status
  const toggleFavorite = (e) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? `Removed ${item.name} from favorites` : `Added ${item.name} to favorites`);
  };

  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
    >
      <div className="relative aspect-[4/3]">
        <img
          src={item.image}
          alt={item.name}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/images/menu-pizza.svg';
          }}
        />
        
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          {item.isNew && (
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">NEW</span>
          )}
          {item.isPopular && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
          )}
        </div>

        <motion.button
          onClick={toggleFavorite}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md"
        >
          {isFavorite ? (
            <MdFavorite className="text-red-500 text-xl" />
          ) : (
            <MdFavoriteBorder className="text-gray-400 text-xl" />
          )}
        </motion.button>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-800">{item.name}</h3>
          <span className="font-bold text-red-600 ml-2">
            {formatCurrency(calculatePrice(), userCurrency)}
          </span>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">{item.description}</p>

        {item.ingredients?.length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Ingredients</h4>
            <div className="flex flex-wrap gap-1">
              {item.ingredients.map((ingredient, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <button
              onClick={decrementQuantity}
              className="p-1 text-gray-500 hover:text-red-600"
            >
              <FaMinus />
            </button>
            <span className="text-base font-medium w-6 text-center">{quantity}</span>
            <button
              onClick={incrementQuantity}
              className="p-1 text-gray-500 hover:text-red-600"
            >
              <FaPlus />
            </button>
          </div>
          
          <motion.button
            onClick={handleAddToCart}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-2 bg-red-600 text-white px-3 py-2 rounded-full text-sm font-medium hover:bg-red-700"
          >
            <FaShoppingCart />
            <span>Add to Cart</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default MenuItem;
