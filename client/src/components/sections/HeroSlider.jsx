// client/src/components/sections/HeroSlider.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { containerVariants } from '../../animations/variants';

const HeroSlider = ({ slides }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for right, -1 for left
  const currency = useSelector(state => state.currency.current);
  
  // Auto slide change
  useEffect(() => {
    // Define handleNext inside useEffect to avoid dependency issues
    const handleAutoSlide = () => {
      setDirection(1);
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    };

    const interval = setInterval(handleAutoSlide, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);
  
  // Handle next slide
  const handleNext = () => {
    setDirection(1);
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };
  
  // Handle previous slide
  const handlePrev = () => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };
  
  // Animation variants
  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 }
      }
    },
    exit: (direction) => ({
      x: direction > 0 ? -1000 : 1000,
      opacity: 0,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 }
      }
    })
  };
    // Content animation variants
  const contentVariants = {
    enter: {
      y: 50,
      opacity: 0
    },
    center: {
      y: 0,
      opacity: 1,
      transition: {
        y: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.4 }
      }
    },
    exit: {
      y: -50,
      opacity: 0,
      transition: {
        y: { duration: 0.2 },
        opacity: { duration: 0.2 }
      }
    }
  };  // Format currency with current locale and currency
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency?.code || 'NGN'
    }).format(price);
  };
  
  // Dot indicator variants
  const dotVariants = {
    inactive: { scale: 1, opacity: 0.5 },
    active: { 
      scale: 1.2, 
      opacity: 1,
      transition: { duration: 0.3 } 
    }
  };
  
  return (
    <div className="relative h-screen md:h-[80vh] min-h-[600px] overflow-hidden bg-gray-900">
      {/* Slider */}
      <FramerPresence initial={false} custom={direction}>
        <motion.div
          key={currentSlide}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ 
              backgroundImage: `url(${slides[currentSlide].image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-black/50" />
          </div>

          {/* Content */}
          <div className="absolute inset-0 z-20 flex items-center">
            <div className="container mx-auto px-4">
              <motion.div 
                className="max-w-2xl text-white"
                initial="enter"
                animate="center"
                exit="exit"
                variants={containerVariants}
              >
                <motion.h1 
                  className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4"
                  variants={contentVariants}
                >
                  {slides[currentSlide].title}
                </motion.h1>
                <motion.p 
                  className="text-lg md:text-xl mb-6 text-gray-200"
                  variants={contentVariants}
                >
                  {slides[currentSlide].subtitle}
                </motion.p>                <motion.div 
                  className="text-2xl md:text-3xl font-bold mb-8"
                  variants={contentVariants}
                >
                  {formatPrice(slides[currentSlide].price)}
                </motion.div>
                <motion.div 
                  variants={contentVariants}
                >
                  <Link
                    to={slides[currentSlide].link}
                    className="inline-block bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3 rounded-full transition-colors"
                  >
                    {slides[currentSlide].cta}
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </FramerPresence>

      {/* Navigation Buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 text-white p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
        aria-label="Previous slide"
      >
        <FaChevronLeft className="text-2xl" />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 text-white p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
        aria-label="Next slide"
      >
        <FaChevronRight className="text-2xl" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-0 right-0 z-30 flex justify-center space-x-2">
        {slides.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => {
              setDirection(index > currentSlide ? 1 : -1);
              setCurrentSlide(index);
            }}
            variants={dotVariants}
            initial="inactive"
            animate={currentSlide === index ? "active" : "inactive"}
            className={`w-3 h-3 rounded-full ${
              currentSlide === index ? 'bg-white' : 'bg-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;