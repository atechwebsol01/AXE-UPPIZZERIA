// server/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const authController = require('../controllers/authController');
const validate = require('../middleware/validator');
const { authLimiter, otpLimiter, passwordResetLimiter } = require('../config/limiter');

// Registration validation rules
const registerValidation = [
  check('firstName', 'First name is required').not().isEmpty().trim(),
  check('lastName', 'Last name is required').not().isEmpty().trim(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('phoneNumber', 'Please enter a valid phone number').matches(/^\+?[0-9]{10,15}$/),
  check('password', 'Password must be at least 6 characters').isLength({ min: 6 })
];

// Login validation rules
const loginValidation = [
  check('identifier', 'Email or phone number is required').not().isEmpty(),
  check('password', 'Password is required').not().isEmpty()
];

// OTP verification validation rules
const otpValidation = [
  check('userId', 'User ID is required').not().isEmpty(),
  check('otp', 'OTP is required').isLength({ min: 6, max: 6 }).isNumeric()
];

// Password reset request validation rules
const forgotPasswordValidation = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail()
];

// Password reset validation rules
const resetPasswordValidation = [
  check('password', 'Password must be at least 6 characters').isLength({ min: 6 })
];

// Routes
router.post('/register', authLimiter, registerValidation, validate, authController.register);
router.post('/verify', otpLimiter, otpValidation, validate, authController.verifyOTP);
router.post('/resend-otp', otpLimiter, check('userId', 'User ID is required').not().isEmpty(), validate, authController.resendOTP);
router.post('/login', authLimiter, loginValidation, validate, authController.login);
router.post('/refresh-token', check('refreshToken', 'Refresh token is required').not().isEmpty(), validate, authController.refreshToken);
router.post('/forgot-password', passwordResetLimiter, forgotPasswordValidation, validate, authController.forgotPassword);
router.post('/reset-password/:token', passwordResetLimiter, resetPasswordValidation, validate, authController.resetPassword);
router.post('/logout', authController.logout);
router.get('/me', authController.getCurrentUser);

// Admin login route
router.post(
  '/admin/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
  ],
  validate,
  authController.adminLogin
);

module.exports = router;