// MenuPage.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMenu } from '../redux/slices/menuSlice';
import { FaSearch, FaPizzaSlice, FaUtensils, FaWineGlass, FaIceCream, FaShoppingCart } from 'react-icons/fa';
import { MdRestaurantMenu, MdFilterList } from 'react-icons/md';
import MenuItem from '../components/menu/MenuItem';
import MenuItemSkeleton from '../components/menu/MenuItemSkeleton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CartDrawer from '../components/cart/CartDrawer';
import FilterPanel from '../components/menu/FilterPanel';
import { menuFilters } from '../constants/menuFilters';

const MenuPage = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector(state => state.menu);
  const cartItems = useSelector(state => state.cart.items);
  
  // State variables
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [dietaryFilter, setDietaryFilter] = useState('all');
  const [priceRange, setPriceRange] = useState(menuFilters.priceRanges[0].range);
  const [sortBy, setSortBy] = useState('popular');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  
  // Fetch menu items when component mounts
  useEffect(() => {
    dispatch(fetchMenu());
  }, [dispatch]);
  
  if (!items || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size={60} color="#DC2626" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen text-center p-4">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Oops! Something went wrong</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => dispatch(fetchMenu())}
          className="px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Ensure menu items is always an array
  const menuItems = Array.isArray(items) ? items : [];

  // Filter menu items
  const filteredItems = menuItems.filter(item => {
    // Filter by search query
    if (searchQuery) {
      const searchTerms = searchQuery.toLowerCase();
      const searchFields = [
        item.name,
        item.description,
        ...(item.ingredients || [])
      ].map(field => field?.toLowerCase());
      
      if (!searchFields.some(field => field?.includes(searchTerms))) {
        return false;
      }
    }
    
    // Filter by category
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    
    // Filter by subcategory (for pizzas only)
    if (selectedCategory === 'pizza' && selectedSubcategory !== 'all' && 
        item.subcategory !== selectedSubcategory) {
      return false;
    }
    
    // Filter by dietary preference
    if (dietaryFilter === 'vegetarian' && !item.isVegetarian) {
      return false;
    } else if (dietaryFilter === 'spicy' && !item.isSpicy) {
      return false;
    }

    // Get the base price based on item type
    let basePrice;
    if (item.category === 'pizza') {
      // For pizzas, use medium size as base price
      basePrice = item.prices?.medium || 0;
    } else {
      basePrice = item.prices?.regular || 0;
    }

    // Filter by price range
    const [minPrice, maxPrice] = priceRange;
    if (basePrice < minPrice || basePrice > maxPrice) {
      return false;
    }

    return true;
  });

  // Sort filtered items
  const sortedItems = [...filteredItems].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);

      case 'price-low':
        return (a.category === 'pizza' ? a.prices.medium : a.prices.regular) -
          (b.category === 'pizza' ? b.prices.medium : b.prices.regular);

      case 'price-high':
        return (b.category === 'pizza' ? b.prices.medium : b.prices.regular) -
          (a.category === 'pizza' ? a.prices.medium : a.prices.regular);

      case 'new':
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);

      default:
        return 0;
    }
  });

  // Handle filter changes
  const handleSearchChange = (e) => setSearchQuery(e.target.value);
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory('all');
  };
  const handleSubcategoryChange = (subcategory) => setSelectedSubcategory(subcategory);
  const handleDietaryChange = (filter) => setDietaryFilter(filter);
  const handlePriceRangeChange = (range) => setPriceRange(range);
  const handleSortChange = (sort) => setSortBy(sort);
  const toggleCart = () => setIsCartOpen(!isCartOpen);

  // Category icons
  const categoryIcons = {
    all: <MdRestaurantMenu className="text-lg" />,
    pizza: <FaPizzaSlice className="text-lg" />,
    sides: <FaUtensils className="text-lg" />,
    drinks: <FaWineGlass className="text-lg" />,
    desserts: <FaIceCream className="text-lg" />
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Hero section */}
      <div className="bg-gradient-to-r from-red-700 to-red-900 text-white py-8 xs:py-12 sm:py-16 mt-safe">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">Our Menu</h1>
          <p className="text-sm xs:text-base sm:text-lg text-red-100 max-w-2xl">
            Discover our wide range of delicious pizzas, sides, and drinks.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 sm:py-8">
        {/* Search and mobile filter button */}
        <div className="flex flex-col xs:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search menu..."
              className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400"
            />
          </div>
          
          <button
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className="lg:hidden flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            <MdFilterList className="text-xl" />
            <span className="font-medium">Filters</span>
          </button>
        </div>

        {/* Main content layout */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filter section - Desktop */}
          <div className="hidden lg:block lg:w-1/4">
            <div className="bg-white rounded-xl shadow-md overflow-hidden sticky top-24 transition-all">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Filters</h2>
                <FilterPanel 
                  selectedCategory={selectedCategory}
                  dietaryFilter={dietaryFilter}
                  priceRange={priceRange}
                  sortBy={sortBy}
                  onCategoryChange={handleCategoryChange}
                  onDietaryChange={handleDietaryChange}
                  onPriceRangeChange={handlePriceRangeChange}
                  onSortChange={handleSortChange}
                />
              </div>
            </div>
          </div>

          {/* Filter section - Mobile */}
          <div className={`lg:hidden ${isMobileFilterOpen ? 'block' : 'hidden'} mb-6`}>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="p-4">
                <FilterPanel 
                  selectedCategory={selectedCategory}
                  dietaryFilter={dietaryFilter}
                  priceRange={priceRange}
                  sortBy={sortBy}
                  onCategoryChange={handleCategoryChange}
                  onDietaryChange={handleDietaryChange}
                  onPriceRangeChange={handlePriceRangeChange}
                  onSortChange={handleSortChange}
                />
              </div>
            </div>
          </div>

          {/* Menu items section */}
          <div className="lg:w-3/4">
            {/* Category tabs */}
            <div className="mb-6 overflow-x-auto hide-scrollbar snap-x">
              <div className="flex space-x-2 min-w-max">
                {Object.entries(categoryIcons).map(([category, icon]) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryChange(category)}
                    className={`flex items-center px-4 py-2 rounded-full text-sm xs:text-base whitespace-nowrap transition-all ${
                      selectedCategory === category
                        ? 'bg-red-600 text-white shadow-md'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {icon}
                    <span className="ml-2 capitalize">{category}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Menu grid */}
            {loading ? (
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 xs:gap-6">
                {Array(6).fill().map((_, index) => (
                  <MenuItemSkeleton key={index} />
                ))}
              </div>
            ) : sortedItems.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No items found</h3>
                <p className="text-gray-600">Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="flex flex-col xs:flex-row justify-between items-center mb-6">
                  <p className="text-sm text-gray-600 mb-4 xs:mb-0">
                    Showing <span className="font-medium">{sortedItems.length}</span> items
                  </p>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Sort by:</label>
                    <select
                      value={sortBy}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="text-sm border border-gray-200 rounded-lg p-2 bg-white focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400"
                    >
                      <option value="popular">Most Popular</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="new">New Items</option>
                    </select>
                  </div>
                </div>

                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 xs:gap-6"
                >
                  {sortedItems.map((item) => (
                    <motion.div
                      key={item.id}
                      variants={itemVariants}
                    >
                      <MenuItem item={item} />
                    </motion.div>
                  ))}
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Floating cart button */}
      {cartItems.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-safe right-4 xs:right-6 z-50"
        >
          <motion.button
            onClick={toggleCart}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-red-600 text-white rounded-full p-3 xs:p-4 shadow-lg flex items-center space-x-2 hover:bg-red-700 transition-colors"
          >
            <FaShoppingCart className="text-lg xs:text-xl" />
            <span className="font-medium text-sm xs:text-base">
              {cartItems.reduce((total, item) => total + item.quantity, 0)} items
            </span>
          </motion.button>
        </motion.div>
      )}
      
      {/* Cart drawer */}
      <FramerPresence>
        {isCartOpen && (
          <CartDrawer onClose={toggleCart} />
        )}
      </FramerPresence>
    </div>
  );
};

export default MenuPage;