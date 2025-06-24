// server/services/verificationService.js
const { generateRandomCode } = require('../utils/tokenUtils');
const emailService = require('./emailService');
const smsService = require('./smsService');

class VerificationService {
  static async sendEmailVerification(user) {
    const code = generateRandomCode(6);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Update user's verification code
    user.verificationCodes.email = {
      code,
      expiresAt
    };
    await user.save();

    // Send verification email
    const emailData = {
      to: user.email,
      subject: 'Verify Your Email - Axe-up Pizzeria',
      template: 'email-verification',
      data: {
        name: user.firstName,
        code,
        expiresIn: '30 minutes'
      }
    };

    return await emailService.sendEmail(emailData);
  }

  static async sendPhoneVerification(user) {
    const code = generateRandomCode(6);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update user's verification code
    user.verificationCodes.phone = {
      code,
      expiresAt
    };
    await user.save();

    // Send verification SMS
    const message = `Your Axe-up Pizzeria verification code is: ${code}. Valid for 10 minutes.`;
    return await smsService.sendSMS(user.phoneNumber, message);
  }

  static async verifyEmail(user, code) {
    if (!user.verificationCodes.email || !user.verificationCodes.email.code) {
      throw new Error('No verification code found. Please request a new one.');
    }

    if (Date.now() > user.verificationCodes.email.expiresAt) {
      throw new Error('Verification code has expired. Please request a new one.');
    }

    if (user.verificationCodes.email.code !== code) {
      throw new Error('Invalid verification code.');
    }

    user.isEmailVerified = true;
    user.verificationCodes.email = undefined;
    
    if (user.accountStatus === 'pending') {
      user.accountStatus = 'active';
    }
    
    await user.save();
    return true;
  }

  static async verifyPhone(user, code) {
    if (!user.verificationCodes.phone || !user.verificationCodes.phone.code) {
      throw new Error('No verification code found. Please request a new one.');
    }

    if (Date.now() > user.verificationCodes.phone.expiresAt) {
      throw new Error('Verification code has expired. Please request a new one.');
    }

    if (user.verificationCodes.phone.code !== code) {
      throw new Error('Invalid verification code.');
    }

    user.isPhoneVerified = true;
    user.verificationCodes.phone = undefined;
    await user.save();
    return true;
  }

  static isUserVerified(user) {
    // User must have either email or phone verified
    return user.isEmailVerified || user.isPhoneVerified;
  }
}

module.exports = VerificationService;
