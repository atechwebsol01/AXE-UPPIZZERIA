import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { FaGlobeAfrica, FaChevronDown } from 'react-icons/fa';
import { setCurrency } from '../../redux/slices/currencySlice';

const CURRENCIES = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', flag: '🇳🇬' },
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧' },
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi', flag: '🇬🇭' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', flag: '🇰🇪' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', flag: '🇿🇦' },
];

// Simulated exchange rates
const EXCHANGE_RATES = {
  NGN: 1,
  USD: 0.00067,
  GBP: 0.00053,
  EUR: 0.00062,
  GHS: 0.0085,
  KES: 0.086,
  ZAR: 0.013,
};

const CurrencySwitcher = () => {
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const currentCurrency = useSelector(state => state.currency?.current) || {
    code: 'NGN',
    symbol: '₦',
    flag: '🇳🇬'
  };
  
  const handleCurrencyChange = (currency) => {
    dispatch(setCurrency({
      code: currency.code,
      symbol: currency.symbol,
      exchangeRate: EXCHANGE_RATES[currency.code],
      flag: currency.flag
    }));
    
    setIsOpen(false);
  };
  
  // Animation variants
  const dropdownVariants = {
    hidden: { opacity: 0, y: -20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring", stiffness: 300, damping: 25 } 
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      scale: 0.95,
      transition: { duration: 0.2 } 
    }
  };
  
  return (
    <div className="relative">
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-1 text-sm bg-red-900 hover:bg-red-950 text-white py-1 px-2 rounded-lg transition-colors duration-200"
      >
        <FaGlobeAfrica className="mr-1" />
        <span>{currentCurrency ? `${currentCurrency.flag} ${currentCurrency.code}` : 'NGN'}</span>
        <FaChevronDown 
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          size={10}
        />
      </motion.button>
      
      <FramerPresence>
        {isOpen && (
          <motion.div 
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg overflow-hidden z-50"
          >
            <div className="py-1 max-h-60 overflow-y-auto">
              {CURRENCIES.map((currency) => (
                <motion.button
                  key={currency.code}
                  onClick={() => handleCurrencyChange(currency)}
                  whileHover={{ backgroundColor: "#f3f4f6" }}
                  className={`w-full text-left px-4 py-2 text-sm ${
                    currentCurrency && currentCurrency.code === currency.code 
                      ? 'bg-red-50 text-red-600' 
                      : 'text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="mr-2">{currency.flag}</span>
                      <span>{currency.code}</span>
                    </div>
                    <span className="text-gray-500 text-xs">{currency.symbol}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </FramerPresence>
    </div>
  );
};

export default CurrencySwitcher;