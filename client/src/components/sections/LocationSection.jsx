// client/src/components/sections/LocationSection.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaPhoneAlt, FaDirections } from 'react-icons/fa';

const LocationSection = ({ locations }) => {
  const [activeLocation, setActiveLocation] = useState(0);
  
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
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  };
  
  const mapVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  };
  
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Locations list */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="lg:w-1/3"
      >
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Our Locations</h3>
          </div>
          
          <div>
            {locations.map((location, index) => (
              <motion.div
                key={location.id}
                variants={itemVariants}
                onClick={() => setActiveLocation(index)}
                className={`p-4 cursor-pointer border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors ${
                  activeLocation === index ? 'bg-red-50' : ''
                }`}
              >
                <h4 className={`text-base font-medium ${
                  activeLocation === index ? 'text-red-600' : 'text-gray-800'
                } mb-1`}>
                  {location.area}
                </h4>
                <p className="text-sm text-gray-600 mb-2">{location.address}</p>
                <div className="flex items-center text-sm text-gray-500">
                  <FaPhoneAlt className="mr-2" size={12} />
                  <a
                    href={`tel:${location.phone}`}
                    className="hover:text-red-600 transition-colors"
                  >
                    {location.phone}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
      
      {/* Map */}
      <motion.div
        variants={mapVariants}
        initial="hidden"
        animate="visible"
        className="lg:w-2/3"
      >
        <div className="bg-white rounded-xl shadow-md overflow-hidden h-full">
          <div className="relative w-full h-96">
            {/* This would be a real map integration in production */}
            <div className="w-full h-full bg-gray-200">
              {/* Placeholder for the map */}
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <FaMapMarkerAlt className="text-red-600 text-4xl mx-auto mb-2" />
                  <h3 className="text-lg font-medium text-gray-800 mb-1">
                    {locations[activeLocation].area}
                  </h3>
                  <p className="text-gray-600 mb-4">{locations[activeLocation].address}</p>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(
                      locations[activeLocation].address
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <FaDirections className="mr-2" />
                    Get Directions
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LocationSection;