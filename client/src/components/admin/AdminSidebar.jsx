// Components/admin/AdminSidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaHome, 
  FaPizzaSlice, 
  FaClipboardList, 
  FaUsers, 
  FaChartPie, 
  FaTags, 
  FaCogs, 
  FaBars,
  FaMotorcycle
} from 'react-icons/fa';
import logo from '../../assets/images/logo.png';

const AdminSidebar = ({ isOpen, onToggle }) => {
  // Navigation links
  const navLinks = [
    { path: '/admin', icon: <FaHome />, label: 'Dashboard' },
    { path: '/admin/orders', icon: <FaClipboardList />, label: 'Orders' },
    { path: '/admin/menu', icon: <FaPizzaSlice />, label: 'Menu Items' },
    { path: '/admin/customers', icon: <FaUsers />, label: 'Customers' },
    { path: '/admin/delivery', icon: <FaMotorcycle />, label: 'Delivery' },
    { path: '/admin/promotions', icon: <FaTags />, label: 'Promotions' },
    { path: '/admin/analytics', icon: <FaChartPie />, label: 'Analytics' },
    { path: '/admin/settings', icon: <FaCogs />, label: 'Settings' }
  ];
  
  // Animation variants
  const sidebarVariants = {
    expanded: { width: '16rem', transition: { duration: 0.3 } },
    collapsed: { width: '5rem', transition: { duration: 0.3 } }
  };
  
  const labelVariants = {
    expanded: { opacity: 1, x: 0, display: 'block', transition: { duration: 0.2 } },
    collapsed: { 
      opacity: 0, 
      x: -10, 
      transitionEnd: { display: 'none' },
      transition: { duration: 0.2 } 
    }
  };
  
  return (
    <motion.div
      variants={sidebarVariants}
      initial={false}
      animate={isOpen ? 'expanded' : 'collapsed'}
      className="fixed left-0 top-0 h-screen bg-gray-800 text-white z-30 shadow-xl flex flex-col"
    >
      {/* Logo and Toggle Button */}
      <div className="flex items-center justify-between px-4 py-6 border-b border-gray-700">
        <div className="flex items-center overflow-hidden">
          <img src={logo} alt="Axe-up Pizzeria" className="h-8 w-8" />
          <motion.span
            variants={labelVariants}
            className="ml-3 font-bold text-xl"
          >
            Axe-up Admin
          </motion.span>
        </div>
        <button 
          onClick={onToggle}
          className="text-gray-400 hover:text-white"
        >
          <FaBars />
        </button>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 py-6 px-2 overflow-y-auto">
        <ul className="space-y-2">
          {navLinks.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) => `
                  flex items-center py-3 px-3 rounded-lg transition-colors
                  ${isActive ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-700'}
                `}
                end={link.path === '/admin'}
              >
                <span className="text-xl">{link.icon}</span>
                <motion.span
                  variants={labelVariants}
                  className="ml-4 text-sm font-medium"
                >
                  {link.label}
                </motion.span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* Status */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center">
          <div className="relative">
            <div className="w-2 h-2 absolute top-0 right-0 bg-green-500 rounded-full"></div>
            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
              A
            </div>
          </div>
          <motion.div
            variants={labelVariants}
            className="ml-3"
          >
            <p className="text-sm font-medium">Admin Mode</p>
            <p className="text-xs text-gray-400">Online</p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminSidebar;