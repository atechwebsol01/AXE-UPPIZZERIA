import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaClock, FaTag, FaShoppingCart } from 'react-icons/fa';
import LoadingSpinner from '../components/common/LoadingSpinner';

const OffersPage = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  // Fetch offers data (would be from API in production)
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const offersData = [
        {
          id: 1,
          title: 'TGIF Special',
          code: 'FRIDAY25',
          description: 'Get 25% off all large pizzas every Friday from 4pm to 9pm. Valid for dine-in and takeaway orders.',
          discount: '25% off',
          category: 'weekly',
          image: '/images/offers/tgif.jpg',
          validUntil: '2025-12-31',
          terms: 'Valid only on Fridays from 4PM to 9PM. Cannot be combined with other offers. Valid for large pizzas only.'
        },
        {
          id: 2,
          title: 'Student Deal',
          code: 'STUDENT',
          description: 'Show your valid student ID and get a free soft drink with any medium or large pizza purchase.',
          discount: 'Free Drink',
          category: 'ongoing',
          image: '/images/offers/student.jpg',
          validUntil: 'Ongoing',
          terms: 'Must present valid student ID at time of purchase. One free soft drink per pizza. Valid for dine-in and takeaway only.'
        },
        {
          id: 3,
          title: 'Family Mega Bundle',
          code: 'FAMILY',
          description: '2 Large pizzas, 4 sides, and 2L drink for ₦15,000 only. Perfect for family gatherings!',
          discount: 'Special Bundle',
          category: 'bundle',
          image: '/images/offers/family.jpg',
          validUntil: '2025-07-15',
          terms: 'Choice of any 2 large pizzas from the classic range. Sides include garlic bread, potato wedges, chicken wings, or fries.'
        },
        {
          id: 4,
          title: 'New Customer Special',
          code: 'WELCOME',
          description: 'First-time customers get 20% off their first order when they create an account.',
          discount: '20% off',
          category: 'new',
          image: '/images/offers/welcome.jpg',
          validUntil: 'Ongoing',
          terms: 'Valid for first-time customers only. Must create an account and verify email to receive the discount code.'
        },
        {
          id: 5,
          title: 'Midweek Madness',
          code: 'MIDWEEK',
          description: 'Buy any large pizza and get a medium pizza for free every Tuesday and Wednesday.',
          discount: 'Free Medium Pizza',
          category: 'weekly',
          image: '/images/offers/midweek.jpg',
          validUntil: '2025-08-31',
          terms: 'Valid only on Tuesdays and Wednesdays. Free pizza must be of equal or lesser value than the purchased pizza.'
        },
        {
          id: 6,
          title: 'Online Exclusive',
          code: 'ONLINE15',
          description: 'Get 15% off your order when you order through our website or mobile app.',
          discount: '15% off',
          category: 'ongoing',
          image: '/images/offers/online.jpg',
          validUntil: 'Ongoing',
          terms: 'Valid for online orders only. Cannot be combined with other offers or discounts.'
        }
      ];
      
      setOffers(offersData);
      setLoading(false);
    }, 1000);
  }, []);

  // Filter offers by category
  const filteredOffers = activeFilter === 'all' 
    ? offers 
    : offers.filter(offer => offer.category === activeFilter);

  // Calculate days remaining for offer
  const getDaysRemaining = (expiryDate) => {
    if (expiryDate === 'Ongoing') return 'Ongoing';
    
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return 'Expired';
    if (diffDays === 1) return '1 day left';
    return `${diffDays} days left`;
  };

  // Animation variants
  const pageVariants = {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: { 
        duration: 0.4,
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    },
    hover: {
      y: -10,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size={60} color="#DC2626" />
      </div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="min-h-screen bg-gray-50 py-24 px-4"
    >
      <div className="container mx-auto">
        <motion.div variants={itemVariants} className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Special Offers</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Take advantage of our exclusive deals and promotions to enjoy more delicious pizza for less.
          </p>
        </motion.div>
        
        {/* Filters */}
        <motion.div variants={itemVariants} className="mb-8 flex flex-wrap justify-center gap-2">
          {['all', 'ongoing', 'weekly', 'bundle', 'new'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                activeFilter === filter
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              } transition-colors`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </motion.div>
        
        {/* Offers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredOffers.map((offer) => (
            <motion.div
              key={offer.id}
              variants={itemVariants}
              whileHover="hover"
              className="bg-white rounded-xl shadow-md overflow-hidden"
            >
              <div className="h-48 overflow-hidden relative">
                <div className="absolute inset-0 bg-gray-300">
                  {/* Placeholder for image */}
                  <div className="w-full h-full flex items-center justify-center bg-gray-200">
                    <FaTag className="text-gray-400 text-4xl" />
                  </div>
                </div>
                <div className="absolute top-4 right-4 bg-red-600 text-white py-1 px-3 rounded-full text-sm font-medium">
                  {offer.code}
                </div>
                <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black to-transparent">
                  <h2 className="text-xl font-bold text-white">{offer.title}</h2>
                  <p className="text-gray-200 text-sm">{offer.discount}</p>
                </div>
              </div>
              
              <div className="p-6">
                <p className="text-gray-600 mb-4">{offer.description}</p>
                
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center text-gray-500 text-sm">
                    <FaClock className="mr-1" />
                    <span>{getDaysRemaining(offer.validUntil)}</span>
                  </div>
                  
                  <Link to="/menu">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center text-red-600 font-medium hover:text-red-700 text-sm"
                    >
                      <FaShoppingCart className="mr-1" />
                      Order Now
                    </motion.button>
                  </Link>
                </div>
                
                <div className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">
                  <p><strong>Terms:</strong> {offer.terms}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* No offers message */}
        {filteredOffers.length === 0 && (
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-lg p-8 text-center shadow-md max-w-md mx-auto"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No offers available</h3>
            <p className="text-gray-600 mb-4">There are currently no offers in this category.</p>
            <button
              onClick={() => setActiveFilter('all')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              View All Offers
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default OffersPage;