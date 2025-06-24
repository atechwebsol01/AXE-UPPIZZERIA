// client/src/App.jsx
import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { AnimatePresence as FramerPresence } from 'framer-motion';

// Styles
import './styles/globals.css';
import './styles/themes.css';
import './styles/animations.css';
import './styles/responsive.css';
import './styles/utilities.css';

// Providers
import { AuthProvider } from './context/AuthContext';
import { OrderProvider } from './context/OrderContext';
import { ThemeProvider } from './context/ThemeContext';

// Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';

// Pages - Lazy loaded for better performance
const HomePage = lazy(() => import('./pages/HomePage'));
const MenuPage = lazy(() => import('./pages/MenuPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const OrderHistoryPage = lazy(() => import('./pages/profile/OrderHistoryPage'));
const AddressesPage = lazy(() => import('./pages/profile/AddressesPage'));
const FavoritesPage = lazy(() => import('./pages/profile/FavoritesPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminMenuPage = lazy(() => import('./pages/admin/AdminMenuPage'));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage'));
const AdminPromotionsPage = lazy(() => import('./pages/admin/AdminPromotionsPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));
const LocationsPage = lazy(() => import('./pages/LocationsPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const VerifyOTPPage = lazy(() => import('./pages/auth/VerifyOTPPage'));

const App = () => {
  const { isAuthenticated } = useSelector(state => state.auth);
  const { darkMode, colorScheme } = useSelector(state => state.theme);
  
  // Apply theme and color scheme to root HTML element
  useEffect(() => {
    const root = document.documentElement;
    
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Remove previous color scheme classes
    ['red', 'blue', 'green', 'purple', 'orange'].forEach(color => {
      root.classList.remove(`theme-${color}`);
    });
    
    // Add new color scheme class
    root.classList.add(`theme-${colorScheme || 'red'}`);
  }, [darkMode, colorScheme]);
  
  return (
    <AuthProvider>
      <OrderProvider>
        <ThemeProvider>
          <Router>
            <ScrollToTop />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#333',
                  color: '#fff',
                },
              }}
            />
            
            <Suspense fallback={
              <div className="flex h-screen items-center justify-center">
                <LoadingSpinner size={60} color="#DC2626" />
              </div>
            }>
              <FramerPresence mode="wait">
                <div className="flex flex-col min-h-screen">
                  <Header />
                  
                  <main className="flex-grow pt-20">
                    <Routes>
                      {/* Public routes */}
                      <Route path="/" element={<HomePage />} />
                      <Route path="/menu" element={<MenuPage />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/locations" element={<LocationsPage />} />
                      <Route path="/offers" element={<OffersPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/track-order" element={<TrackOrderPage />} />
                      
                      {/* Auth routes */}
                      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
                      <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} />
                      <Route path="/verify-otp" element={!isAuthenticated ? <VerifyOTPPage /> : <Navigate to="/" />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                      
                      {/* Protected routes */}
                      <Route path="/checkout" element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      } />
                      <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
                      
                      {/* Profile routes */}
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      } />
                      <Route path="/orders" element={
                        <ProtectedRoute>
                          <OrderHistoryPage />
                        </ProtectedRoute>
                      } />
                      <Route path="/addresses" element={
                        <ProtectedRoute>
                          <AddressesPage />
                        </ProtectedRoute>
                      } />
                      <Route path="/favorites" element={
                        <ProtectedRoute>
                          <FavoritesPage />
                        </ProtectedRoute>
                      } />
                      
                      {/* Admin routes */}
                      <Route path="/admin" element={
                        <AdminRoute>
                          <AdminDashboard />
                        </AdminRoute>
                      } />
                      <Route path="/admin/orders" element={
                        <AdminRoute>
                          <AdminOrdersPage />
                        </AdminRoute>
                      } />
                      <Route path="/admin/menu" element={
                        <AdminRoute>
                          <AdminMenuPage />
                        </AdminRoute>
                      } />
                      <Route path="/admin/customers" element={
                        <AdminRoute>
                          <AdminCustomersPage />
                        </AdminRoute>
                      } />
                      <Route path="/admin/promotions" element={
                        <AdminRoute>
                          <AdminPromotionsPage />
                        </AdminRoute>
                      } />
                      <Route path="/admin/settings" element={
                        <AdminRoute>
                          <AdminSettingsPage />
                        </AdminRoute>
                      } />
                      
                      {/* 404 Page */}
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </main>
                  
                  {/* Don't show footer on admin pages */}
                  {!window.location.pathname.startsWith('/admin') && <Footer />}
                </div>
              </FramerPresence>
            </Suspense>
          </Router>
        </ThemeProvider>
      </OrderProvider>
    </AuthProvider>
  );
};

export default App;