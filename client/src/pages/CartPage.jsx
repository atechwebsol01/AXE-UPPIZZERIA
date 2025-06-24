// CartPage.jsx
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  removeFromCart, 
  updateQuantity, 
  clearCart 
} from '../redux/slices/cartSlice';
import { FaTrash, FaMinus, FaPlus, FaArrowLeft, FaCreditCard } from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import EmptyCart from '../components/cart/EmptyCart';
import DeliveryAddressForm from '../components/checkout/DeliveryAddressForm';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.items);
  const currency = useSelector((state) => state.currency.current);
  const user = useSelector((state) => state.auth.user);
  
  const [step, setStep] = useState('cart'); // cart, delivery, payment
  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    address: '',
    city: '',
    state: 'Lagos',
    landmark: '',
    deliveryInstructions: ''
  });
  const deliveryFee = 1000; // Default 1000 Naira
  const [deliveryTime, setDeliveryTime] = useState('asap'); // asap, scheduled
  const [scheduledTime, setScheduledTime] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');
  
  // Calculate cart totals
  const subtotal = cartItems.reduce((total, item) => total + item.totalPrice, 0);
  const discount = promoDiscount;
  const total = subtotal + deliveryFee - discount;
  
  // Check if cart is empty
  useEffect(() => {
    if (cartItems.length === 0 && step !== 'cart') {
      setStep('cart');
    }
  }, [cartItems, step]);
  
  // Handle remove item from cart
  const handleRemoveItem = (itemId) => {
    dispatch(removeFromCart(itemId));
  };
  
  // Handle update quantity
  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= 10) {
      dispatch(updateQuantity({ id: itemId, quantity: newQuantity }));
    }
  };
  
  // Handle promo code application
  const handleApplyPromo = () => {
    // This would call an API to validate in production
    setPromoError('');
    
    // Some example promo codes for demonstration
    const promoCodes = {
      'WELCOME25': { type: 'percentage', value: 25 },
      'AXEUP500': { type: 'fixed', value: 500 },
      'FRIDAY25': { type: 'percentage', value: 25 },
      'STUDENT': { type: 'fixed', value: 300 },
      'FAMILY': { type: 'percentage', value: 15 }
    };
    
    if (promoCode.trim() === '') {
      setPromoError('Please enter a promo code');
      return;
    }
    
    const promo = promoCodes[promoCode.toUpperCase()];
    
    if (!promo) {
      setPromoError('Invalid promo code');
      return;
    }
    
    // Calculate discount
    const discount = promo.type === 'percentage' 
      ? (subtotal * promo.value / 100) 
      : promo.value;
    
    setPromoDiscount(discount);
  };
  
  // Handle delivery time selection
  const handleDeliveryTimeChange = (e) => {
    setDeliveryTime(e.target.value);
  };
  
  // Handle scheduled time change
  const handleScheduledTimeChange = (e) => {
    setScheduledTime(e.target.value);
  };
  
  // Handle proceed to checkout
  const handleProceedToDelivery = () => {
    if (cartItems.length === 0) return;
    setStep('delivery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Handle proceed to payment
  const handleProceedToPayment = () => {
    // Validate delivery address form
    const requiredFields = ['fullName', 'phoneNumber', 'address', 'city', 'state'];
    const isValid = requiredFields.every(field => deliveryAddress[field].trim() !== '');
    
    if (!isValid) {
      alert('Please fill all required fields');
      return;
    }
    
    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Handle payment method selection and processing
  const handlePayment = (paymentMethod) => {
    // In a real app, this would integrate with Paystack, Flutterwave, etc.
    console.log('Processing payment with:', paymentMethod);
    console.log('Order details:', {
      items: cartItems,
      subtotal,
      deliveryFee,
      discount,
      total,
      deliveryAddress,
      deliveryTime,
      scheduledTime: deliveryTime === 'scheduled' ? scheduledTime : null
    });
    
    // Simulate successful payment and redirect to confirmation
    setTimeout(() => {
      dispatch(clearCart());
      navigate('/order-confirmation', { 
        state: { 
          orderId: `AXE${Math.floor(100000 + Math.random() * 900000)}`,
          total,
          deliveryTime: deliveryTime === 'asap' ? 'As soon as possible' : scheduledTime
        } 
      });
    }, 2000);
  };
  
  // Animation variants
  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.3 } }
  };
  
  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.2 } }
  };
  
  // If cart is empty and we're on the cart step
  if (cartItems.length === 0 && step === 'cart') {
    return <EmptyCart />;
  }
  
  return (
    <motion.div 
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen bg-gray-50 py-12"
    >
      <div className="container mx-auto px-4">
        {/* Checkout steps */}
        <div className="mb-8">
          <div className="flex justify-center items-center mb-8">
            <div className={`flex items-center ${step === 'cart' ? 'text-red-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'cart' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">Cart</span>
            </div>
            <div className={`w-16 h-1 mx-2 ${step === 'cart' ? 'bg-gray-200' : 'bg-red-600'}`}></div>
            <div className={`flex items-center ${step === 'delivery' ? 'text-red-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'delivery' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">Delivery</span>
            </div>
            <div className={`w-16 h-1 mx-2 ${step === 'payment' ? 'bg-red-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${step === 'payment' ? 'text-red-600' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'payment' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                3
              </div>
              <span className="ml-2 text-sm font-medium">Payment</span>
            </div>
          </div>
        </div>
        
        {/* Page title */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            {step === 'cart' && 'Your Cart'}
            {step === 'delivery' && 'Delivery Information'}
            {step === 'payment' && 'Payment'}
          </h1>
          <p className="text-gray-600 mt-2">
            {step === 'cart' && 'Review your items before checking out'}
            {step === 'delivery' && 'Where should we deliver your order?'}
            {step === 'payment' && 'Complete your order with a secure payment'}
          </p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content - changes based on step */}
          <div className="w-full lg:w-2/3">
            <AnimatePresence mode="wait">
              {/* Cart items */}
              {step === 'cart' && (
                <motion.div 
                  key="cart"
                  variants={pageVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="bg-white rounded-xl shadow-md overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                      <h2 className="text-xl font-semibold text-gray-800">
                        Cart Items ({cartItems.length})
                      </h2>
                      {cartItems.length > 0 && (
                        <button 
                          onClick={() => dispatch(clearCart())}
                          className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center"
                        >
                          <FaTrash className="mr-1" size={14} />
                          Clear Cart
                        </button>
                      )}
                    </div>
                    
                    <div className="divide-y divide-gray-100">
                      <AnimatePresence>
                        {cartItems.map((item) => (
                          <motion.div 
                            key={item.id}
                            variants={itemVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="py-4 flex items-center"
                          >
                            <img 
                              src={item.image} 
                              alt={item.name} 
                              className="w-20 h-20 rounded-lg object-cover"
                            />
                            <div className="ml-4 flex-grow">
                              <h3 className="text-lg font-medium text-gray-800">{item.name}</h3>
                              <p className="text-sm text-gray-600">
                                Size: {item.size.charAt(0).toUpperCase() + item.size.slice(1)}
                              </p>
                              {item.extras && item.extras.length > 0 && (
                                <p className="text-sm text-gray-600">
                                  Extras: {item.extras.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center">
                              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                                <button 
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                  className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600"
                                >
                                  <FaMinus size={12} />
                                </button>
                                <span className="px-3 py-1 text-gray-700 font-medium">
                                  {item.quantity}
                                </span>
                                <button 
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                  className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600"
                                >
                                  <FaPlus size={12} />
                                </button>
                              </div>
                              <div className="ml-6 text-right">
                                <p className="text-lg font-semibold text-gray-800">
                                  {formatCurrency(item.totalPrice, currency?.code)}
                                </p>
                                <button 
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                  <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <Link to="/menu">
                      <button className="flex items-center text-red-600 hover:text-red-800 font-medium">
                        <FaArrowLeft className="mr-2" size={14} />
                        Continue Shopping
                      </button>
                    </Link>
                  </div>
                </motion.div>
              )}
              
              {/* Delivery information */}
              {step === 'delivery' && (
                <motion.div 
                  key="delivery"
                  variants={pageVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="bg-white rounded-xl shadow-md overflow-hidden"
                >
                  <div className="p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">
                      Delivery Information
                    </h2>
                    
                    <DeliveryAddressForm 
                      deliveryAddress={deliveryAddress}
                      setDeliveryAddress={setDeliveryAddress}
                    />
                    
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Delivery Time
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-red-600 transition-colors">
                          <input 
                            type="radio" 
                            name="deliveryTime" 
                            value="asap" 
                            checked={deliveryTime === 'asap'} 
                            onChange={handleDeliveryTimeChange}
                            className="text-red-600 focus:ring-red-500"
                          />
                          <div className="ml-3">
                            <span className="text-base font-medium text-gray-800">
                              As soon as possible
                            </span>
                            <p className="text-sm text-gray-600">
                              Estimated delivery: 30-45 minutes
                            </p>
                          </div>
                        </label>
                        <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-red-600 transition-colors">
                          <input 
                            type="radio" 
                            name="deliveryTime" 
                            value="scheduled" 
                            checked={deliveryTime === 'scheduled'} 
                            onChange={handleDeliveryTimeChange}
                            className="text-red-600 focus:ring-red-500"
                          />
                          <div className="ml-3">
                            <span className="text-base font-medium text-gray-800">
                              Schedule for later
                            </span>
                            <p className="text-sm text-gray-600">
                              Choose a specific time
                            </p>
                          </div>
                        </label>
                      </div>
                      
                      {deliveryTime === 'scheduled' && (
                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Delivery Time
                          </label>
                          <input 
                            type="datetime-local" 
                            value={scheduledTime} 
                            onChange={handleScheduledTimeChange}
                            min={new Date().toISOString().slice(0, 16)}
                            className="border border-gray-300 rounded-lg py-2 px-3 w-full focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between">
                    <button 
                      onClick={() => setStep('cart')}
                      className="flex items-center text-red-600 hover:text-red-800 font-medium"
                    >
                      <FaArrowLeft className="mr-2" size={14} />
                      Back to Cart
                    </button>
                    <motion.button 
                      onClick={handleProceedToPayment}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="py-2 px-6 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg shadow-sm transition-colors duration-300"
                    >
                      Continue to Payment
                    </motion.button>
                  </div>
                </motion.div>
              )}
              
              {/* Payment methods */}
              {step === 'payment' && (
                <motion.div 
                  key="payment"
                  variants={pageVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="bg-white rounded-xl shadow-md overflow-hidden"
                >
                  <div className="p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">
                      Payment Method
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Paystack */}
                      <motion.button 
                        onClick={() => handlePayment('paystack')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="p-4 border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <img 
                            src="/images/payment/paystack.png" 
                            alt="Paystack" 
                            className="w-8 h-8 object-contain"
                          />
                          <span className="ml-3 font-medium text-gray-800">Paystack</span>
                        </div>
                        <span className="text-sm text-gray-500">Credit/Debit Card</span>
                      </motion.button>
                      
                      {/* Flutterwave */}
                      <motion.button 
                        onClick={() => handlePayment('flutterwave')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <img 
                            src="/images/payment/flutterwave.png" 
                            alt="Flutterwave" 
                            className="w-8 h-8 object-contain"
                          />
                          <span className="ml-3 font-medium text-gray-800">Flutterwave</span>
                        </div>
                        <span className="text-sm text-gray-500">Multiple Options</span>
                      </motion.button>
                      
                      {/* Bank Transfer */}
                      <motion.button 
                        onClick={() => handlePayment('bank_transfer')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <FaCreditCard className="w-6 h-6 text-blue-600" />
                          <span className="ml-3 font-medium text-gray-800">Bank Transfer</span>
                        </div>
                        <span className="text-sm text-gray-500">Pay via Bank</span>
                      </motion.button>
                      
                      {/* Cash on Delivery */}
                      <motion.button 
                        onClick={() => handlePayment('cash_on_delivery')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="p-4 border border-gray-200 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <span className="ml-3 font-medium text-gray-800">Cash on Delivery</span>
                        </div>
                        <span className="text-sm text-gray-500">Pay with Cash</span>
                      </motion.button>
                    </div>
                    
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Order Summary
                      </h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="max-h-60 overflow-y-auto mb-4">
                          {cartItems.map((item) => (
                            <div key={item.id} className="flex justify-between py-2">
                              <span className="text-gray-700">
                                {item.quantity}x {item.name} ({item.size.charAt(0).toUpperCase() + item.size.slice(1)})
                              </span>
                              <span className="font-medium text-gray-800">
                                {formatCurrency(item.totalPrice, currency?.code)}
                              </span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="border-t border-gray-200 pt-4">
                          <div className="flex justify-between py-1">
                            <span className="text-gray-600">Subtotal</span>
                            <span className="font-medium text-gray-800">
                              {formatCurrency(subtotal, currency?.code)}
                            </span>
                          </div>
                          <div className="flex justify-between py-1">
                            <span className="text-gray-600">Delivery Fee</span>
                            <span className="font-medium text-gray-800">
                              {formatCurrency(deliveryFee, currency?.code)}
                            </span>
                          </div>
                          {discount > 0 && (
                            <div className="flex justify-between py-1">
                              <span className="text-green-600">Discount</span>
                              <span className="font-medium text-green-600">
                                -{formatCurrency(discount, currency?.code)}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between py-2 text-lg font-bold">
                            <span className="text-gray-800">Total</span>
                            <span className="text-red-600">
                              {formatCurrency(total, currency?.code)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between">
                    <button 
                      onClick={() => setStep('delivery')}
                      className="flex items-center text-red-600 hover:text-red-800 font-medium"
                    >
                      <FaArrowLeft className="mr-2" size={14} />
                      Back to Delivery
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Order summary sidebar */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-xl shadow-md overflow-hidden sticky top-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Order Summary
                </h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-800">
                      {formatCurrency(subtotal, currency?.code)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium text-gray-800">
                      {formatCurrency(deliveryFee, currency?.code)}
                    </span>
                  </div>
                  
                  {discount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-green-600">Discount</span>
                      <span className="font-medium text-green-600">
                        -{formatCurrency(discount, currency?.code)}
                      </span>
                    </div>
                  )}
                  
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex justify-between">
                      <span className="text-gray-800 font-semibold">Total</span>
                      <span className="font-bold text-lg text-red-600">
                        {formatCurrency(total, currency?.code)}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Promo code */}
                {step === 'cart' && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">
                      Apply Promo Code
                    </h3>
                    <div className="flex space-x-2">
                      <input 
                        type="text" 
                        value={promoCode} 
                        onChange={(e) => setPromoCode(e.target.value)} 
                        placeholder="Enter code"
                        className="border border-gray-300 rounded-lg px-3 py-2 flex-grow focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                      />
                      <motion.button 
                        onClick={handleApplyPromo}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-red-600 text-white rounded-lg px-4 py-2 font-medium hover:bg-red-700 transition-colors"
                      >
                        Apply
                      </motion.button>
                    </div>
                    {promoError && (
                      <p className="text-red-600 text-sm mt-1">{promoError}</p>
                    )}
                    {discount > 0 && (
                      <p className="text-green-600 text-sm mt-1">
                        Promo code applied successfully!
                      </p>
                    )}
                  </div>
                )}
                
                {/* Action button */}
                {step === 'cart' && (
                  <motion.button 
                    onClick={handleProceedToDelivery}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={cartItems.length === 0}
                    className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-colors duration-300 ${
                      cartItems.length === 0 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    Proceed to Checkout
                  </motion.button>
                )}
                
                {/* Delivery information summary */}
                {step === 'payment' && (
                  <div className="mt-6 bg-gray-50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">
                      Delivery Details
                    </h3>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Address:</span> {deliveryAddress.address}, {deliveryAddress.city}, {deliveryAddress.state}
                    </p>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Contact:</span> {deliveryAddress.phoneNumber}
                    </p>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Delivery Time:</span> {deliveryTime === 'asap' ? 'As soon as possible' : scheduledTime}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartPage;