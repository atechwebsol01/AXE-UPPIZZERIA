// HomePage.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaMotorcycle, FaPhoneAlt, FaShoppingCart } from 'react-icons/fa';
import { MdLocalOffer } from 'react-icons/md';

// Components
import HeroSlider from '../components/sections/HeroSlider';  // Correct
import PopularItems from '../components/sections/PopularItems';
import SpecialOffers from '../components/sections/SpecialOffers';
import TestimonialSection from '../components/sections/TestimonialSection';
import LocationSection from '../components/sections/LocationSection';
import CurrencySwitcher from '../components/common/CurrencySwitcher';

const HomePage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const cartItems = useSelector((state) => state.cart.items);
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  // Hero section data
  const heroSlides = [
    {
      id: 1,
      image: '/images/hero/hero-pepperoni.jpg',
      title: 'Classic Pepperoni Delight',
      subtitle: 'Our signature pepperoni pizza with extra cheese',
      price: 4500, // in Naira
      cta: 'Order Now',
      link: '/menu?category=pizza&filter=classic'
    },
    {
      id: 2,
      image: '/images/hero/hero-suya.jpg',
      title: 'Nigerian Suya Fusion',
      subtitle: 'The perfect blend of Italian tradition and Nigerian suya spice',
      price: 5200,
      cta: 'Try It Today',
      link: '/menu?category=pizza&filter=local'
    },
    {
      id: 3,
      image: '/images/hero/hero-vip.jpg',
      title: 'VIP Meat Feast',
      subtitle: 'For the serious meat lovers - beef, chicken, pepperoni & sausage',
      price: 6500,
      cta: 'Treat Yourself',
      link: '/menu?category=pizza&filter=premium'
    }
  ];

  // Popular locations in Nigeria
  const locations = [
    { id: 1, area: 'Lekki Phase 1', address: '15 Admiralty Way, Lekki Phase 1, Lagos', phone: '+234 906 716 0056' },
    { id: 2, area: 'Ikeja GRA', address: '24 Isaac John Street, GRA, Ikeja, Lagos', phone: '+234 374 987 74' },
    { id: 3, area: 'Victoria Island', address: '42 Adeola Odeku Street, Victoria Island, Lagos', phone: '+234 906 716 0056' },
    { id: 4, area: 'Abuja Central', address: '10 Gana Street, Maitama, Abuja', phone: '+234 374 987 74' }
  ];

  // Special offers
  const specialOffers = [
    {
      id: 1,
      title: 'TGIF Special',
      description: 'Get 25% off all large pizzas every Friday from 4pm to 9pm',
      code: 'FRIDAY25',
      image: '/images/offers/friday-special.jpg',
      expiryDate: '2025-06-30'
    },
    {
      id: 2,
      title: 'Student Deal',
      description: 'Show your student ID and get a free soft drink with any medium or large pizza',
      code: 'STUDENT',
      image: '/images/offers/student-deal.jpg',
      expiryDate: 'Ongoing'
    },
    {
      id: 3,
      title: 'Family Mega Bundle',
      description: '2 Large pizzas, 4 sides, and 2L drink for ₦15,000 only',
      code: 'FAMILY',
      image: '/images/offers/family-bundle.jpg',
      expiryDate: '2025-07-15'
    }
  ];

  // Simulate page loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { 
        duration: 0.5, 
        when: "beforeChildren",
        staggerChildren: 0.1
      } 
    }
  };

  const childVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 120 }
    }
  };

  // Loading animation
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-red-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-32 h-32 mb-4"
        >
          <img src="/images/logo-circular.png" alt="Axe-up Pizzeria" className="w-full h-full" />
        </motion.div>
        <motion.p 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-red-600 text-xl font-semibold"
        >
          Preparing fresh ingredients...
        </motion.p>
      </div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-white"
    >
      {/* Utility bar with currency switcher */}
      <div className="bg-red-800 text-white py-2 px-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <a href="tel:+2349067160056" className="flex items-center hover:text-yellow-300 transition duration-200">
            <FaPhoneAlt className="mr-2" /> +234 906 716 0056
          </a>
          <div className="hidden md:block w-px h-4 bg-red-400"></div>
          <span className="hidden md:flex items-center">
            <FaMotorcycle className="mr-2" /> Free delivery on orders above ₦10,000
          </span>
        </div>
        <CurrencySwitcher />
      </div>

      {/* Hero Section */}
      <HeroSlider slides={heroSlides} />

      {/* Quick Actions */}
      <motion.div 
        variants={childVariants}
        className="container mx-auto py-8 px-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/menu" className="group">
            <div className="bg-yellow-400 rounded-lg p-6 flex items-center justify-between shadow-md transform transition-transform duration-300 group-hover:scale-105">
              <div>
                <h3 className="text-2xl font-bold text-red-900">Order Online</h3>
                <p className="text-red-800">Fresh pizza delivered to your door</p>
              </div>
              <FaShoppingCart className="text-4xl text-red-900 group-hover:animate-bounce" />
            </div>
          </Link>
          
          <Link to="/offers" className="group">
            <div className="bg-red-600 rounded-lg p-6 flex items-center justify-between shadow-md transform transition-transform duration-300 group-hover:scale-105">
              <div>
                <h3 className="text-2xl font-bold text-white">Special Deals</h3>
                <p className="text-red-100">Check out our latest promotions</p>
              </div>
              <MdLocalOffer className="text-4xl text-white group-hover:animate-bounce" />
            </div>
          </Link>
          
          <Link to="/locations" className="group">
            <div className="bg-green-600 rounded-lg p-6 flex items-center justify-between shadow-md transform transition-transform duration-300 group-hover:scale-105">
              <div>
                <h3 className="text-2xl font-bold text-white">Our Locations</h3>
                <p className="text-green-100">Find the nearest Axe-up Pizzeria</p>
              </div>
              <svg className="w-10 h-10 text-white group-hover:animate-bounce" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
            </div>
          </Link>
        </div>
      </motion.div>

      {/* Popular Menu Items Section */}
      <motion.section 
        variants={childVariants}
        className="py-16 bg-gray-50"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-900 mb-2">Customer Favorites</h2>
            <p className="text-lg text-gray-700">Our most ordered pizzas loved by Nigerians</p>
          </div>
          <PopularItems />
          <div className="text-center mt-10">
            <Link to="/menu">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-red-600 text-white py-3 px-8 rounded-full text-lg font-semibold shadow-lg hover:bg-red-700 transition duration-300"
              >
                View Full Menu
              </motion.button>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Special Offers */}
      <motion.section 
        variants={childVariants}
        className="py-16 bg-yellow-50"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-900 mb-2">Hot Deals & Offers</h2>
            <p className="text-lg text-gray-700">Save big with these exclusive offers</p>
          </div>
          <SpecialOffers offers={specialOffers} />
        </div>
      </motion.section>

      {/* Testimonials */}
      <motion.section 
        variants={childVariants}
        className="py-16 bg-white"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-900 mb-2">What Our Customers Say</h2>
            <p className="text-lg text-gray-700">Hear from happy pizza lovers across Nigeria</p>
          </div>
          <TestimonialSection />
        </div>
      </motion.section>

      {/* Locations */}
      <motion.section 
        variants={childVariants}
        className="py-16 bg-red-50"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-red-900 mb-2">Visit Us Today</h2>
            <p className="text-lg text-gray-700">Find your nearest Axe-up Pizzeria location</p>
          </div>
          <LocationSection locations={locations} />
        </div>
      </motion.section>

      {/* Mobile App Section */}
      <motion.section 
        variants={childVariants}
        className="py-16 bg-gradient-to-r from-red-600 to-red-800 text-white"
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Download Our Mobile App</h2>
              <p className="text-lg mb-6">Order faster, track your delivery in real-time, and earn exclusive rewards with our mobile app.</p>
              <div className="flex space-x-4">
                <motion.a 
                  href="#" 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-block"
                >
                  <img src="/images/app-store-badge.png" alt="Download on App Store" className="h-12" />
                </motion.a>
                <motion.a 
                  href="#" 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-block"
                >
                  <img src="/images/google-play-badge.png" alt="Get it on Google Play" className="h-12" />
                </motion.a>
              </div>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <motion.img 
                initial={{ y: 20 }}
                animate={{ y: [20, 0, 20] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                src="/images/app-mockup.png" 
                alt="Axe-up Pizzeria Mobile App" 
                className="w-full max-w-xs"
              />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Floating Cart Button */}
      {totalItems > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <Link to="/cart">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="bg-red-600 text-white rounded-full p-4 shadow-lg flex items-center"
            >
              <FaShoppingCart className="text-xl mr-2" />
              <span className="font-bold">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
            </motion.button>
          </Link>
        </motion.div>
      )}
    </motion.div>
  );
};

export default HomePage;