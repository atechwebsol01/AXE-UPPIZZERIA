// server/controllers/authController.js
const User = require('../models/User');
const Token = require('../models/Token');
const { generateToken } = require('../utils/tokenUtils');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendSMS } = require('../services/smsService');
const { sendEmail } = require('../services/emailService');

/**
 * Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
exports.register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      address,
      city,
      state
    } = req.body;

    // Check if user exists
    const userExists = await User.findOne({
      $or: [{ email }, { phoneNumber }]
    });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or phone number already exists'
      });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    
    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      address,
      city,
      state,
      verification: {
        otp: hashedOtp,
        expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
      },
      isVerified: false
    });

    // Send OTP via SMS
    await sendSMS(
      phoneNumber,
      `Your Axe-up Pizzeria verification code is: ${otp}. Valid for 10 minutes.`
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your phone number.',
      data: {
        userId: user._id
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again later.'
    });
  }
};

/**
 * Verify user phone number with OTP
 * @route POST /api/auth/verify
 * @access Public
 */
exports.verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if OTP is expired
    if (user.verification.expiresAt < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    // Verify OTP
    const isValidOtp = await bcrypt.compare(otp, user.verification.otp);
    if (!isValidOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please try again.'
      });
    }

    // Mark user as verified
    user.isVerified = true;
    user.verification = undefined;
    await user.save();

    // Generate tokens
    const accessToken = generateToken(user._id, 'access');
    const refreshToken = generateToken(user._id, 'refresh');

    // Save refresh token
    await Token.create({
      user: user._id,
      token: refreshToken,
      type: 'refresh',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    // Send welcome email
    await sendEmail(
      user.email,
      'Welcome to Axe-up Pizzeria!',
      `Dear ${user.firstName},\n\nWelcome to Axe-up Pizzeria! Your account has been successfully verified. You can now enjoy ordering delicious pizzas from our menu.\n\nThank you for choosing Axe-up Pizzeria!\n\nBest regards,\nThe Axe-up Pizzeria Team`
    );

    res.status(200).json({
      success: true,
      message: 'Phone number verified successfully.',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber
        }
      }
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Verification failed. Please try again later.'
    });
  }
};

/**
 * Resend OTP for verification
 * @route POST /api/auth/resend-otp
 * @access Public
 */
exports.resendOTP = async (req, res) => {
  try {
    const { userId } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Update user verification
    user.verification = {
      otp: hashedOtp,
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
    };
    await user.save();

    // Send OTP via SMS
    await sendSMS(
      user.phoneNumber,
      `Your Axe-up Pizzeria verification code is: ${otp}. Valid for 10 minutes.`
    );

    res.status(200).json({
      success: true,
      message: 'OTP has been resent to your phone number.'
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend OTP. Please try again later.'
    });
  }
};

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // Find user by email or phone number
    const user = await User.findOne({
      $or: [{ email: identifier }, { phoneNumber: identifier }]
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is verified
    if (!user.isVerified) {
      // Generate new OTP for unverified user
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const hashedOtp = await bcrypt.hash(otp, 10);

      user.verification = {
        otp: hashedOtp,
        expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
      };
      await user.save();

      // Send OTP via SMS
      await sendSMS(
        user.phoneNumber,
        `Your Axe-up Pizzeria verification code is: ${otp}. Valid for 10 minutes.`
      );

      return res.status(403).json({
        success: false,
        message: 'Account not verified. A new verification code has been sent to your phone.',
        data: {
          userId: user._id,
          requiresVerification: true
        }
      });
    }

    // Check password
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate tokens
    const accessToken = generateToken(user._id, 'access');
    const refreshToken = generateToken(user._id, 'refresh');

    // Save refresh token
    await Token.create({
      user: user._id,
      token: refreshToken,
      type: 'refresh',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    // Update last login
    user.lastLogin = Date.now();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          addresses: user.addresses
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again later.'
    });
  }
};

/**
 * Admin Login
 * @route POST /api/auth/admin/login
 * @access Public
 */
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin user
    const admin = await User.findOne({ email, role: 'admin' }).select('+password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // Check password
    const isPasswordMatch = await admin.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // Generate tokens
    const accessToken = generateToken(admin._id, 'access');
    const refreshToken = generateToken(admin._id, 'refresh');

    // Save refresh token
    await Token.create({
      user: admin._id,
      token: refreshToken,
      type: 'refresh',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    // Update last login
    admin.lastLogin = Date.now();
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: admin._id,
          firstName: admin.firstName,
          lastName: admin.lastName,
          email: admin.email,
          role: admin.role,
          permissions: admin.permissions
        }
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again later.'
    });
  }
};

/**
 * Refresh access token
 * @route POST /api/auth/refresh-token
 * @access Public
 */
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // Verify token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Check if token exists in database
    const tokenDoc = await Token.findOne({
      token: refreshToken,
      user: decoded.id,
      type: 'refresh'
    });

    if (!tokenDoc || tokenDoc.expiresAt < Date.now()) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token'
      });
    }

    // Generate new access token
    const accessToken = generateToken(decoded.id, 'access');

    res.status(200).json({
      success: true,
      data: {
        accessToken
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
};

/**
 * Forgot password
 * @route POST /api/auth/forgot-password
 * @access Public
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User with this email does not exist'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Save reset token
    user.passwordReset = {
      token: hashedToken,
      expiresAt: Date.now() + 60 * 60 * 1000 // 1 hour
    };
    await user.save();

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    // Send email
    await sendEmail(
      user.email,
      'Password Reset - Axe-up Pizzeria',
      `Dear ${user.firstName},\n\nYou have requested to reset your password. Please click on the link below to reset your password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you did not request this, please ignore this email and your password will remain unchanged.\n\nBest regards,\nThe Axe-up Pizzeria Team`
    );

    res.status(200).json({
      success: true,
      message: 'Password reset link has been sent to your email'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset. Please try again later.'
    });
  }
};

/**
 * Reset password
 * @route POST /api/auth/reset-password/:token
 * @access Public
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Hash token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find user with valid reset token
    const user = await User.findOne({
      'passwordReset.token': hashedToken,
      'passwordReset.expiresAt': { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Update password
    user.password = password;
    user.passwordReset = undefined;
    await user.save();

    // Invalidate all existing refresh tokens
    await Token.deleteMany({ user: user._id, type: 'refresh' });

    // Send confirmation email
    await sendEmail(
      user.email,
      'Password Reset Successful - Axe-up Pizzeria',
      `Dear ${user.firstName},\n\nYour password has been successfully reset. If you did not perform this action, please contact our support team immediately.\n\nBest regards,\nThe Axe-up Pizzeria Team`
    );

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password. Please try again later.'
    });
  }
};

/**
 * Logout user
 * @route POST /api/auth/logout
 * @access Private
 */
exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // Remove refresh token from database
    await Token.findOneAndDelete({ token: refreshToken });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed. Please try again later.'
    });
  }
};

/**
 * Get current user
 * @route GET /api/auth/me
 * @access Private
 */
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user information. Please try again later.'
    });
  }
};