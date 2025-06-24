// AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  FaUsers, 
  FaPizzaSlice, 
  FaChartLine, 
  FaWallet,
  FaEllipsisV,
  FaUserCheck,
  FaUserClock,
  FaShoppingCart,
  FaMoneyBillWave
} from 'react-icons/fa';
import { 
  fetchDashboardStats, 
  fetchRecentOrders, 
  fetchTopProducts,
  fetchPendingVerifications
} from '../../redux/slices/adminSlice';
import { logout } from '../../redux/slices/authSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import RevenueChart from '../../components/admin/RevenueChart';
import OrderStatusChart from '../../components/admin/OrderStatusChart';
import AdminHeader from '../../components/admin/AdminHeader';
import OrderTable from '../../components/admin/OrderTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import NotificationCenter from '../../components/admin/NotificationCenter';
import { formatCurrency } from '../../utils/formatCurrency';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { 
    stats, 
    recentOrders, 
    topProducts,
    pendingVerifications,
    loading 
  } = useSelector(state => state.admin);
  
  const [timeRange, setTimeRange] = useState('today');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  // Fetch data when component mounts
  useEffect(() => {
    dispatch(fetchDashboardStats(timeRange));
    dispatch(fetchRecentOrders());
    dispatch(fetchTopProducts());
    dispatch(fetchPendingVerifications());
  }, [dispatch, timeRange]);
  
  // Handle time range change
  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };
  
  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  
  // Toggle notifications panel
  const toggleNotifications = () => {
    setIsNotificationsOpen(!isNotificationsOpen);
  };
  
  // Handle logout
  const handleLogout = () => {
    dispatch(logout());
  };
  
  // Placeholder data (would come from API in real app)
  const orderStats = {
    pending: 8,
    preparing: 12,
    delivery: 5,
    completed: 87,
    cancelled: 3
  };
  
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
      transition: { duration: 0.3 }
    }
  };
  
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <AdminSidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />
      
      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${
        isSidebarOpen ? 'ml-64' : 'ml-20'
      }`}>
        {/* Header */}
        <AdminHeader 
          user={user}
          onToggleSidebar={toggleSidebar}
          onToggleNotifications={toggleNotifications}
          onLogout={handleLogout}
        />
        
        {/* Notifications Panel */}
        <NotificationCenter 
          isOpen={isNotificationsOpen} 
          onClose={() => setIsNotificationsOpen(false)} 
        />
        
        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <LoadingSpinner size={60} color="#DC2626" />
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="h-full"
            >
              {/* Page Header with Stats */}
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                  <p className="text-gray-600">Welcome back, {user?.firstName}!</p>
                </div>
                
                <div className="mt-4 md:mt-0 flex items-center bg-white rounded-lg shadow p-1">
                  {['today', 'week', 'month', 'year'].map((range) => (
                    <button
                      key={range}
                      onClick={() => handleTimeRangeChange(range)}
                      className={`px-4 py-2 text-sm font-medium rounded-md ${
                        timeRange === range
                          ? 'bg-red-600 text-white'
                          : 'text-gray-600 hover:bg-red-50'
                      } transition-colors`}
                    >
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* User Verification Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Pending Verifications</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {stats?.pendingVerifications || 0}
                      </h3>
                    </div>
                    <div className="bg-yellow-100 p-3 rounded-lg">
                      <FaUserClock className="text-yellow-600 text-xl" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Verified Users</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {stats?.verifiedUsers || 0}
                      </h3>
                    </div>
                    <div className="bg-green-100 p-3 rounded-lg">
                      <FaUserCheck className="text-green-600 text-xl" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Pending Orders</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {stats?.pendingOrders || 0}
                      </h3>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <FaShoppingCart className="text-blue-600 text-xl" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Pending Payments</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {formatCurrency(stats?.pendingPayments || 0, 'NGN')}
                      </h3>
                    </div>
                    <div className="bg-purple-100 p-3 rounded-lg">
                      <FaMoneyBillWave className="text-purple-600 text-xl" />
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Existing Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Revenue</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {formatCurrency(stats?.revenue || 0, 'NGN')}
                      </h3>
                      <div className="mt-2 flex items-center">
                        <span className={`text-xs font-medium ${
                          stats?.revenueChange >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stats?.revenueChange >= 0 ? '+' : ''}{stats?.revenueChange || 0}%
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs. previous period</span>
                      </div>
                    </div>
                    <div className="bg-red-100 p-3 rounded-lg">
                      <FaWallet className="text-red-600 text-xl" />
                    </div>
                  </div>
                </motion.div>
                
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Orders</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {stats?.orders || 0}
                      </h3>
                      <div className="mt-2 flex items-center">
                        <span className={`text-xs font-medium ${
                          stats?.ordersChange >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stats?.ordersChange >= 0 ? '+' : ''}{stats?.ordersChange || 0}%
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs. previous period</span>
                      </div>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <FaPizzaSlice className="text-blue-600 text-xl" />
                    </div>
                  </div>
                </motion.div>
                
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Customers</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {stats?.customers || 0}
                      </h3>
                      <div className="mt-2 flex items-center">
                        <span className={`text-xs font-medium ${
                          stats?.customersChange >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stats?.customersChange >= 0 ? '+' : ''}{stats?.customersChange || 0}%
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs. previous period</span>
                      </div>
                    </div>
                    <div className="bg-green-100 p-3 rounded-lg">
                      <FaUsers className="text-green-600 text-xl" />
                    </div>
                  </div>
                </motion.div>
                
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Avg. Order Value</p>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {formatCurrency(stats?.avgOrderValue || 0, 'NGN')}
                      </h3>
                      <div className="mt-2 flex items-center">
                        <span className={`text-xs font-medium ${
                          stats?.avgOrderValueChange >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stats?.avgOrderValueChange >= 0 ? '+' : ''}{stats?.avgOrderValueChange || 0}%
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs. previous period</span>
                      </div>
                    </div>
                    <div className="bg-purple-100 p-3 rounded-lg">
                      <FaChartLine className="text-purple-600 text-xl" />
                    </div>
                  </div>
                </motion.div>
              </div>
              
              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-800">Revenue Overview</h3>
                    <button className="text-gray-400 hover:text-gray-600">
                      <FaEllipsisV />
                    </button>
                  </div>
                  <div className="h-80">
                    <RevenueChart data={stats?.revenueData || []} timeRange={timeRange} />
                  </div>
                </motion.div>
                
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-800">Order Status</h3>
                    <button className="text-gray-400 hover:text-gray-600">
                      <FaEllipsisV />
                    </button>
                  </div>
                  <div className="h-80">
                    <OrderStatusChart data={orderStats} />
                  </div>
                </motion.div>
              </div>
              
              {/* Recent Orders and Top Products */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <motion.div
                  variants={itemVariants}
                  className="lg:col-span-2 bg-white rounded-xl shadow-md overflow-hidden"
                >
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
                      <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                        View All
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <OrderTable orders={recentOrders || []} />
                  </div>
                </motion.div>
                
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-md overflow-hidden"
                >
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-800">Top Products</h3>
                      <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                        View All
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <ul className="space-y-6">
                      {(topProducts || []).map((product, index) => (
                        <li key={product.id} className="flex items-center">
                          <span className="flex-shrink-0 w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-semibold text-sm">
                            {index + 1}
                          </span>
                          <div className="ml-4 flex-grow">
                            <h4 className="text-sm font-medium text-gray-800">{product.name}</h4>
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-xs text-gray-500">{product.orders} orders</span>
                              <span className="text-sm font-medium text-gray-800">
                                {formatCurrency(product.revenue, 'NGN')}
                              </span>
                            </div>
                            <div className="mt-2 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-red-600 rounded-full" 
                                style={{ width: `${product.percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </li>
                      ))}
                      
                      {/* Placeholder if no products */}
                      {(!topProducts || topProducts.length === 0) && (
                        <div className="text-center py-4 text-gray-500">
                          <p>No data available</p>
                        </div>
                      )}
                    </ul>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;



