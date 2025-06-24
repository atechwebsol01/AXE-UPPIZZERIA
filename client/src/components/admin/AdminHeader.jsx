import React, { useState } from 'react';
import { motion, AnimatePresence as FramerPresence } from 'framer-motion';
import { 
  FaBars, 
  FaBell, 
  FaUserCircle, 
  FaCog, 
  FaSignOutAlt, 
  FaSearch 
} from 'react-icons/fa';

const AdminHeader = ({ 
  user, 
  onToggleSidebar, 
  onToggleNotifications, 
  onLogout 
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  return (
    <header className="bg-white shadow-sm z-20 relative">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Left section */}
          <div className="flex items-center">
            <button
              onClick={onToggleSidebar}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <FaBars className="h-6 w-6" />
            </button>
            
            {/* Search Bar */}
            <div className="hidden md:flex items-center ml-6">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-red-500 focus:border-red-500 sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button
              onClick={onToggleNotifications}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <div className="relative">
                <FaBell className="h-6 w-6" />
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
              </div>
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={toggleProfileMenu}
                className="flex items-center space-x-3 focus:outline-none"
              >
                <FaUserCircle className="h-8 w-8 text-gray-400" />
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-700">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">Admin</p>
                </div>
              </button>

              <FramerPresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5"
                  >
                    <button
                      onClick={() => {/* Navigate to settings */}}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full"
                    >
                      <FaCog className="mr-3 h-5 w-5 text-gray-400" />
                      Settings
                    </button>
                    <button
                      onClick={onLogout}
                      className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 w-full"
                    >
                      <FaSignOutAlt className="mr-3 h-5 w-5 text-red-400" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </FramerPresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;