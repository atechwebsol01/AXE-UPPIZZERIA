// Define filter options
export const menuFilters = {
  categories: [
    { id: 'all', name: 'All Items', icon: 'MdRestaurantMenu' },
    { id: 'pizza', name: 'Pizzas', icon: 'FaPizzaSlice' },
    { id: 'sides', name: 'Sides', icon: 'FaUtensils' },
    { id: 'drinks', name: 'Drinks', icon: 'FaWineGlass' },
    { id: 'desserts', name: 'Desserts', icon: 'FaIceCream' }
  ],
  subcategories: {
    pizza: [
      { id: 'all', name: 'All Pizzas' },
      { id: 'specialty', name: 'Specialty', description: 'Unique fusion and gourmet pizzas' },
      { id: 'classic', name: 'Classic', description: 'Traditional Italian favorites' }
    ],
    sides: [
      { id: 'all', name: 'All Sides' },
      { id: 'wings', name: 'Wings' },
      { id: 'bread', name: 'Bread' },
      { id: 'salads', name: 'Salads' }
    ]
  },
  dietary: [
    { id: 'all', name: 'All' },
    { id: 'vegetarian', name: 'Vegetarian', icon: 'FaLeaf' },
    { id: 'spicy', name: 'Spicy', icon: 'FaPepperHot' },
    { id: 'halal', name: 'Halal', icon: 'FaStar' }
  ],
  priceRanges: [
    { id: 'all', name: 'All Prices', range: [0, Infinity] },
    { id: 'budget', name: 'Under ₦3,000', range: [0, 3000] },
    { id: 'mid', name: '₦3,000 - ₦6,000', range: [3000, 6000] },
    { id: 'premium', name: 'Above ₦6,000', range: [6000, Infinity] }
  ],
  sortOptions: [
    { value: 'popular', label: 'Most Popular' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'new', label: 'New Items' }
  ]
};
