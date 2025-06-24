import React from 'react';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { FaTimes, FaBell, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

const NotificationCenter = ({ isOpen, onClose }) => {
  // Mock notifications - replace with real data from your state management
  const notifications = [
    {
      id: 1,
      type: 'success',
      message: 'New order received #1234',
      time: '2 minutes ago'
    },
    {
      id: 2,
      type: 'warning',
      message: 'Low stock alert for Pepperoni Pizza',
      time: '5 minutes ago'
    }
  ];

  const slideVariants = {
    hidden: { x: '100%', opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: '100%', opacity: 0 }
  };

  return (
    <FramerPresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-25 z-40"
            onClick={onClose}
          />

          {/* Notification Panel */}
          <motion.div
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={slideVariants}
            transition={{ type: 'tween' }}
            className="fixed right-0 top-0 h-full w-80 bg-white shadow-lg z-50"
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <div className="flex items-center">
                <FaBell className="text-red-500 mr-2" />
                <h2 className="text-lg font-semibold">Notifications</h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes />
              </button>
            </div>

            {/* Notifications List */}
            <div className="overflow-y-auto h-[calc(100%-60px)]">
              {notifications.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start">
                        {notification.type === 'success' ? (
                          <FaCheckCircle className="text-green-500 mt-1" />
                        ) : (
                          <FaExclamationCircle className="text-yellow-500 mt-1" />
                        )}
                        <div className="ml-3 flex-1">
                          <p className="text-sm text-gray-800">{notification.message}</p>
                          <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <FaBell className="text-4xl mb-2" />
                  <p>No new notifications</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </FramerPresence>
  );
};

export default NotificationCenter;