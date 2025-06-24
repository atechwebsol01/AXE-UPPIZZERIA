import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaShoppingCart } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';

const MenuCombos = () => {
  const navigate = useNavigate();

  const combos = [
    {
      id: 1,
      name: 'Nigerian Feast',
      description: 'Perfect for a family gathering! Includes 1 large Suya Chicken Pizza, 1 large Jollof Rice Pizza, Suya Wings, Peppered Gizzard, and 2 Chapman drinks',
      originalPrice: 18000,
      discountedPrice: 15000,
      savings: 3000,
      image: '/images/menu/combos/nigerian-feast.jpg',
      items: [
        'Large Suya Chicken Pizza',
        'Large Jollof Rice Pizza',
        'Suya Wings (8pcs)',
        'Peppered Gizzard',
        '2 Chapman Drinks'
      ]
    },
    {
      id: 2,
      name: 'Local Favorites',
      description: 'Try our best-selling Nigerian pizzas! Includes 1 medium Asun Pizza, 1 medium Efo Riro Pizza, Yam Fries, and 2 Zobo drinks',
      originalPrice: 14000,
      discountedPrice: 12000,
      savings: 2000,
      image: '/images/menu/combos/local-favorites.jpg',
      items: [
        'Medium Asun Pizza',
        'Medium Efo Riro Pizza',
        'Yam Fries',
        '2 Zobo Drinks'
      ]
    },
    {
      id: 3,
      name: 'Party Pack',
      description: 'Perfect for parties! Get 3 large pizzas of your choice, 2 sides, and 4 drinks at a special price',
      originalPrice: 25000,
      discountedPrice: 20000,
      savings: 5000,
      image: '/images/menu/combos/party-pack.jpg',
      items: [
        '3 Large Pizzas (Your Choice)',
        '2 Sides (Your Choice)',
        '4 Drinks (Your Choice)'
      ]
    }
  ];

  return (
    <div className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Special Combos</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Save big with our carefully curated combinations featuring our most popular items
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {combos.map((combo) => (
            <motion.div
              key={combo.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-xl shadow-md overflow-hidden"
            >
              <div className="relative aspect-[16/9]">
                <img 
                  src={combo.image} 
                  alt={combo.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  Save {formatCurrency(combo.savings, 'NGN')}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{combo.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{combo.description}</p>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">Includes:</h4>
                  <ul className="space-y-1">
                    {combo.items.map((item, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-center">
                        <span className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-sm text-gray-500 line-through">
                      {formatCurrency(combo.originalPrice, 'NGN')}
                    </p>
                    <p className="text-xl font-bold text-red-600">
                      {formatCurrency(combo.discountedPrice, 'NGN')}
                    </p>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/menu')}
                    className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-red-700"
                  >
                    <FaShoppingCart />
                    <span>Order Now</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MenuCombos;
