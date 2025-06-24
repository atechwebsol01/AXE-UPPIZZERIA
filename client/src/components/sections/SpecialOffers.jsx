// client/src/components/sections/SpecialOffers.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaTag, FaClock } from 'react-icons/fa';

const SpecialOffers = () => {
  // Special offers data
  const offers = [
    {
      id: 'friday25',
      title: 'TGIF Special',
      description: 'Get 25% off all large pizzas every Friday from 4pm to 9pm',
      badge: 'FRIDAY25',
      expiry: '2025-12-31',
      daysLeft: '44',
      image: '/images/offers/tgif.jpg',
      link: '/offers/tgif'
    },
    {
      id: 'student',
      title: 'Student Deal',
      description: 'Show your student ID and get a free soft drink with any medium or large pizza',
      badge: 'STUDENT',
      expiry: 'Ongoing',
      image: '/images/offers/student-deal.jpg',
      link: '/offers/student'
    },
    {
      id: 'family',
      title: 'Family Mega Bundle',
      description: '2 Large pizzas, 4 sides, and 2L drink for ₦15,000 only',
      badge: 'FAMILY',
      expiry: '2025-07-15',
      daysLeft: '59',
      image: '/images/offers/family.jpg',
      link: '/offers/family'
    }
  ];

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

  const cardVariants = {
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

  return (
    <section className="py-16 bg-cream-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={containerVariants}
          className="max-w-7xl mx-auto"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
              Hot Deals & Offers
            </h2>
            <p className="text-gray-600">
              Save big with these exclusive offers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {offers.map((offer) => (
              <motion.div
                key={offer.id}
                variants={cardVariants}
                className="bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={offer.image}
                    alt={offer.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/images/offers/default-offer.jpg';
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-red-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      {offer.badge}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {offer.title}
                  </h3>
                  <p className="text-gray-600 mb-4 min-h-[48px]">
                    {offer.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-500">
                      <FaClock className="mr-2" />
                      <span>{offer.expiry === 'Ongoing' ? 'Ongoing' : `${offer.daysLeft} days left`}</span>
                    </div>
                    <Link
                      to={offer.link}
                      className="inline-flex items-center text-red-600 font-semibold hover:text-red-700"
                    >
                      <span>Use Offer</span>
                      <FaTag className="ml-2" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SpecialOffers;