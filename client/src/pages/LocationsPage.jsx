import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaPhoneAlt, FaDirections } from 'react-icons/fa';
import LoadingSpinner from '../components/common/LoadingSpinner';

const LocationsPage = () => {
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch locations data (would be from API in production)
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const locationData = [
        {
          id: 1,
          name: 'Lekki Phase 1',
          address: '15 Admiralty Way, Lekki Phase 1',
          city: 'Lagos',
          phone: '+234 906 716 0056',
          email: 'lekki@axe-uppizzeria.com.ng',
          hours: {
            weekdays: '10:00 AM - 10:00 PM',
            weekends: '10:00 AM - 11:00 PM'
          },
          coordinates: { lat: 6.4414, lng: 3.4717 },
          image: '/images/locations/lekki.jpg'
        },
        {
          id: 2,
          name: 'Ikeja GRA',
          address: '24 Isaac John Street, GRA',
          city: 'Ikeja, Lagos',
          phone: '+234 374 987 74',
          email: 'ikeja@axe-uppizzeria.com.ng',
          hours: {
            weekdays: '10:00 AM - 10:00 PM',
            weekends: '10:00 AM - 11:00 PM'
          },
          coordinates: { lat: 6.5761, lng: 3.3624 },
          image: '/images/locations/ikeja.jpg'
        },
        {
          id: 3,
          name: 'Victoria Island',
          address: '42 Adeola Odeku Street',
          city: 'Victoria Island, Lagos',
          phone: '+234 906 716 0056',
          email: 'vi@axe-uppizzeria.com.ng',
          hours: {
            weekdays: '10:00 AM - 10:00 PM',
            weekends: '10:00 AM - 11:00 PM'
          },
          coordinates: { lat: 6.4281, lng: 3.4219 },
          image: '/images/locations/vi.jpg'
        },
        {
          id: 4,
          name: 'Abuja Central',
          address: '10 Gana Street, Maitama',
          city: 'Abuja, FCT',
          phone: '+234 374 987 74',
          email: 'abuja@axe-uppizzeria.com.ng',
          hours: {
            weekdays: '10:00 AM - 10:00 PM',
            weekends: '10:00 AM - 11:00 PM'
          },
          coordinates: { lat: 9.0765, lng: 7.4912 },
          image: '/images/locations/abuja.jpg'
        }
      ];
      
      setLocations(locationData);
      setSelectedLocation(locationData[0]);
      setLoading(false);
    }, 1000);
  }, []);

  // Animation variants
  const pageVariants = {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: { 
        duration: 0.5,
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
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Our Locations</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Visit any of our locations across Nigeria for the best pizza experience.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Locations List */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-1 bg-white rounded-xl shadow-md overflow-hidden"
          >
            <div className="p-4 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">Choose a Location</h2>
            </div>
            <div className="overflow-y-auto max-h-[480px]">
              {locations.map((location) => (
                <div 
                  key={location.id}
                  onClick={() => setSelectedLocation(location)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors hover:bg-red-50 ${
                    selectedLocation?.id === location.id ? 'bg-red-50' : ''
                  }`}
                >
                  <h3 className={`font-semibold ${
                    selectedLocation?.id === location.id ? 'text-red-600' : 'text-gray-800'
                  }`}>
                    {location.name}
                  </h3>
                  <p className="text-sm text-gray-600">{location.address}, {location.city}</p>
                </div>
              ))}
            </div>
          </motion.div>
          
          {/* Location Details */}
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-2 bg-white rounded-xl shadow-md overflow-hidden"
          >
            {selectedLocation && (
              <>
                <div className="h-64 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gray-300">
                    {/* Placeholder for image */}
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <FaMapMarkerAlt className="text-gray-400 text-4xl" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black to-transparent">
                    <h2 className="text-2xl font-bold text-white">{selectedLocation.name}</h2>
                    <p className="text-gray-200">{selectedLocation.address}, {selectedLocation.city}</p>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Contact Information</h3>
                      <div className="space-y-3">
                        <div className="flex items-center text-gray-600">
                          <FaPhoneAlt className="mr-3 text-red-600" />
                          <a href={`tel:${selectedLocation.phone}`} className="hover:text-red-600 transition-colors">
                            {selectedLocation.phone}
                          </a>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <svg className="w-4 h-4 mr-3 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <a href={`mailto:${selectedLocation.email}`} className="hover:text-red-600 transition-colors">
                            {selectedLocation.email}
                          </a>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Opening Hours</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between text-gray-600">
                          <span>Monday - Friday:</span>
                          <span>{selectedLocation.hours.weekdays}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Saturday - Sunday:</span>
                          <span>{selectedLocation.hours.weekends}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <a 
                      href={`https://maps.google.com/?q=${selectedLocation.address},${selectedLocation.city}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center py-3 px-6 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                    >
                      <FaDirections className="mr-2" />
                      Get Directions
                    </a>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default LocationsPage;