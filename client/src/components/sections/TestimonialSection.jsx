// client/src/components/sections/TestimonialSection.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { FaStar, FaQuoteLeft } from 'react-icons/fa';

const TestimonialSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  
  // Sample testimonials data
  const testimonials = [
    {
      id: 1,
      name: 'Chioma Okafor',
      location: 'Lekki, Lagos',
      image: '/images/testimonials/testimonial-1.jpg',
      rating: 5,
      text: 'The Suya Fusion pizza is absolutely amazing! It has the perfect blend of Nigerian spices. I order it at least once a week, and the delivery is always prompt.',
      date: '2 weeks ago'
    },
    {
      id: 2,
      name: 'Emeka Johnson',
      location: 'Ikeja, Lagos',
      image: '/images/testimonials/testimonial-2.jpg',
      rating: 4,
      text: 'Best pizza in Lagos, hands down! Their customer service is exceptional, and the online ordering system is very easy to use. The pepperoni pizza is my favorite.',
      date: '1 month ago'
    },
    {
      id: 3,
      name: 'Fatima Ahmed',
      location: 'Victoria Island, Lagos',
      image: '/images/testimonials/testimonial-3.jpg',
      rating: 5,
      text: 'I hosted a party and ordered their Family Mega Bundle. Everyone was impressed with the quality and taste. The delivery was also right on time. Will definitely order again!',
      date: '3 weeks ago'
    }
  ];
  
  // Auto rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    }, 8000);
    
    return () => clearInterval(interval);
  }, [testimonials.length]);
  
  // Animation variants
  const testimonialVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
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
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 }
      }
    })
  };
  
  // Star rating component
  const StarRating = ({ rating }) => (
    <div className="flex">
      {[...Array(5)].map((_, i) => (
        <FaStar
          key={i}
          className={i < rating ? "text-yellow-400" : "text-gray-300"}
          size={18}
        />
      ))}
    </div>
  );
  
  // Determine direction for animation
  const [direction, setDirection] = useState(1);
  
  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };
  
  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };
  
  return (
    <div className="bg-white rounded-xl shadow-md p-8 md:p-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-center mb-10">
          <FaQuoteLeft className="text-5xl text-red-100" />
        </div>
        
        <div className="relative h-80">
          <FramerPresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={activeIndex}
              custom={direction}
              variants={testimonialVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0"
            >
              <div className="text-center">
                <p className="text-xl text-gray-700 italic mb-8">
                  "{testimonials[activeIndex].text}"
                </p>
                
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full overflow-hidden mb-3">
                    <img
                      src={testimonials[activeIndex].image}
                      alt={testimonials[activeIndex].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <h4 className="text-lg font-semibold text-gray-800">
                    {testimonials[activeIndex].name}
                  </h4>
                  
                  <p className="text-sm text-gray-500 mb-3">
                    {testimonials[activeIndex].location}
                  </p>
                  
                  <div className="flex items-center">
                    <StarRating rating={testimonials[activeIndex].rating} />
                    <span className="ml-2 text-sm text-gray-500">
                      {testimonials[activeIndex].date}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </FramerPresence>
        </div>
        
        {/* Navigation dots */}
        <div className="flex justify-center space-x-2 mt-6">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setDirection(index > activeIndex ? 1 : -1);
                setActiveIndex(index);
              }}
              className={`w-3 h-3 rounded-full ${
                activeIndex === index ? 'bg-red-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
        
        {/* Navigation arrows */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handlePrev}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          
          <button
            onClick={handleNext}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestimonialSection;