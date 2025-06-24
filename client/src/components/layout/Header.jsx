// Header.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShoppingCart, FaUserCircle, FaMapMarkerAlt, FaBars, FaTimes, FaPhoneAlt } from 'react-icons/fa';
import { MdFastfood, MdLocalOffer } from 'react-icons/md';
import { logout } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';
import CurrencySwitcher from '../common/CurrencySwitcher';
import useOnClickOutside from '../../hooks/useOnClickOutside';

function Header() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const cartItems = useSelector(state => state.cart.items);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    dispatch(logout());
    toast.success('Logged out successfully');
  };
  
  // Handle clicks outside of user menu
  useOnClickOutside(userMenuRef, () => {
    if (isUserMenuOpen) {
      setIsUserMenuOpen(false);
    }
  });

  // Handle scroll event to change header style
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);
  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Toggle user menu
  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Navigation links
  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu', icon: <MdFastfood /> },
    { name: 'Offers', path: '/offers', icon: <MdLocalOffer /> },
    { name: 'Locations', path: '/locations', icon: <FaMapMarkerAlt /> },
    { name: 'Contact', path: '/contact', icon: <FaPhoneAlt /> }
  ];

  // Total cart items count
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  // Animation variants
  const mobileMenuVariants = {
    closed: { opacity: 0, x: '100%', transition: { duration: 0.3 } },
    open: { opacity: 1, x: 0, transition: { duration: 0.3 } }
  };

  const userMenuVariants = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2 } }
  };
  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white shadow-md' 
          : 'bg-gradient-to-b from-black/90 to-transparent'
      }`}
    >
      <div className="container mx-auto px-4">
        <nav className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img 
              src="/images/logo.svg"
              alt="Axe-up Pizzeria" 
              className={`h-12 transition-all duration-300 ${
                isScrolled ? 'brightness-100' : 'brightness-0 invert'
              }`}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/logo-footer.svg';
              }}
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative text-sm font-medium transition-colors duration-300 px-4 py-2 rounded-full ${
                  isScrolled
                    ? location.pathname === link.path
                      ? 'text-red-600'
                      : 'text-gray-800 hover:text-red-600'
                    : location.pathname === link.path
                      ? 'text-white font-bold bg-red-600'
                      : 'text-white hover:text-red-200 hover:bg-red-600 bg-black bg-opacity-20'
                }`}
              >
                {link.name}
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${isScrolled ? 'bg-red-600' : 'bg-white'}`}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right side items (Cart, User, etc) */}
          <div className="flex items-center space-x-4">
            {/* Currency Switcher */}
            <div className="hidden md:block">
              <CurrencySwitcher />
            </div>

            {/* Cart Link */}
            <Link to="/cart" className="relative">
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`text-2xl transition-colors duration-300 ${isScrolled ? 'text-red-600' : 'text-white'}`}
              >
                <FaShoppingCart />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">
                    {cartItemCount}
                  </span>
                )}
              </motion.div>
            </Link>

            {/* User Menu */}
            <div className="relative" ref={userMenuRef}>
              <motion.button
                onClick={toggleUserMenu}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`text-2xl transition-colors duration-300 ${isScrolled ? 'text-gray-700' : 'text-white'}`}
              >
                <FaUserCircle />
              </motion.button>

              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    variants={userMenuVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl overflow-hidden z-50"
                  >                    <div className="py-2">
                      {isAuthenticated && user ? (
                        <>
                          <div className="px-4 py-3 border-b border-gray-100">
                            <p className="text-sm font-medium text-gray-800">Welcome back,</p>
                            <p className="text-sm font-bold text-gray-900">{user.firstName} {user.lastName}</p>
                            <p className="text-sm text-gray-600 truncate">{user.email}</p>
                          </div>
                          <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">👤</span>
                            My Profile
                          </Link>
                          <Link to="/orders" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">📦</span>
                            My Orders
                          </Link>
                          <Link to="/favorites" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">❤️</span>
                            Favorites
                          </Link>
                          <Link to="/addresses" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">📍</span>
                            Saved Addresses
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <span className="mr-2">🚪</span>
                            Sign Out
                          </button>
                        </>
                      ) : (
                        <>
                          <Link to="/login" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">🔑</span>
                            Sign In
                          </Link>
                          <Link to="/register" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">✏️</span>
                            Create Account
                          </Link>
                          <Link to="/track-order" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <span className="mr-2">🔍</span>
                            Track Order
                          </Link>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={toggleMobileMenu}
              className="text-2xl md:hidden transition-colors duration-300"
            >
              {isMobileMenuOpen ? (
                <FaTimes className={isScrolled ? 'text-gray-800' : 'text-white'} />
              ) : (
                <FaBars className={isScrolled ? 'text-gray-800' : 'text-white'} />
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            variants={mobileMenuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 top-16 bg-white z-40 p-4 md:hidden"
          >
            <div className="flex flex-col h-full">
              <nav className="flex-grow">
                <ul className="space-y-1 border-b border-gray-200 pb-6">
                  {navLinks.map((link) => (
                    <li key={link.path}>
                      <Link
                        to={link.path}
                        className={`flex items-center py-3 px-4 rounded-lg ${location.pathname === link.path
                            ? 'bg-red-100 text-red-600'
                            : 'text-gray-700 hover:bg-gray-100'}`}
                        onClick={toggleMobileMenu}
                      >
                        {link.icon && <span className="mr-3">{link.icon}</span>}
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <p className="px-4 text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
                    Account
                  </p>

                  <ul className="space-y-1">
                    {isAuthenticated ? (
                      <>
                        <li>
                          <Link
                            to="/profile"
                            className="flex items-center py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-lg"
                            onClick={toggleMobileMenu}
                          >
                            <span className="mr-3">👤</span>
                            My Profile
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/orders"
                            className="flex items-center py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-lg"
                            onClick={toggleMobileMenu}
                          >
                            <span className="mr-3">📦</span>
                            My Orders
                          </Link>
                        </li>
                        <li>
                          <button
                            onClick={() => {
                              handleLogout();
                              toggleMobileMenu();
                            } }
                            className="flex items-center w-full text-left py-3 px-4 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <span className="mr-3">🚪</span>
                            Sign Out
                          </button>
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          <Link
                            to="/login"
                            className="flex items-center py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-lg"
                            onClick={toggleMobileMenu}
                          >
                            <span className="mr-3">🔑</span>
                            Sign In
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/register"
                            className="flex items-center py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-lg"
                            onClick={toggleMobileMenu}
                          >
                            <span className="mr-3">✏️</span>
                            Create Account
                          </Link>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </nav>

              <div className="pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Select Currency</p>
                    <CurrencySwitcher />
                  </div>

                  <a
                    href="tel:+2349067160056"
                    className="flex items-center text-red-600 font-medium"
                  >
                    <FaPhoneAlt className="mr-2" />
                    Call Us
                  </a>
                </div>

                <div className="mt-6 text-center text-sm text-gray-500">
                  <p>&copy; 2025 Axe-up Pizzeria. All rights reserved.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;