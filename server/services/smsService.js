// server/services/smsService.js
const twilio = require('twilio');
const { twilioSMS } = require('../config/keys');
const { logError, logInfo } = require('../utils/errorLogger');

// Initialize Twilio client
let twilioClient;

const accountSid = process.env.TWILIO_ACCOUNT_SID || twilioSMS?.accountSid;
const authToken = process.env.TWILIO_AUTH_TOKEN || twilioSMS?.authToken;

try {
  // Check if all required Twilio credentials are available
  if (accountSid?.startsWith('AC') && authToken) {
    twilioClient = twilio(accountSid, authToken);
    logInfo('Twilio client initialized successfully', 'smsService');
  } else {
    console.log('Twilio credentials not configured. SMS functionality will be disabled.');
  }
} catch (error) {
  console.log('SMS Service: Optional - service disabled');
}

/**
 * Send SMS message using Twilio
 * @param {String} to - Recipient phone number
 * @param {String} message - SMS message content
 * @returns {Promise<Object>} - SMS delivery result
 */
exports.sendSMS = async (to, message) => {
  try {
    // If Twilio client is not initialized, log warning and return
    if (!twilioClient) {
      logError(new Error('Cannot send SMS: Twilio client not initialized'), 'smsService');
      
      // For development/testing, log the message that would have been sent
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[TWILIO SMS MOCK] To: ${to}, Message: ${message}`);
      }
      
      return {
        success: false,
        message: 'SMS service not available'
      };
    }
    
    // Format phone number to E.164 format if needed
    let formattedNumber = to;
    if (!to.startsWith('+')) {
      // Assuming Nigerian number format
      if (to.startsWith('0')) {
        formattedNumber = `+234${to.substring(1)}`;
      } else {
        formattedNumber = `+${to}`;
      }
    }
    
    // Send SMS
    const result = await twilioClient.messages.create({
      body: message,
      from: twilioSMS.phoneNumber,
      to: formattedNumber
    });
    
    logInfo(`SMS sent successfully to ${formattedNumber}`, 'smsService');
    
    return {
      success: true,
      messageId: result.sid,
      status: result.status
    };
  } catch (error) {
    logError(error, 'smsService');
    
    // For development/testing, log the message that would have been sent
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[TWILIO SMS MOCK - ERROR] To: ${to}, Message: ${message}`);
      console.error('Twilio Error:', error.message);
    }
    
    return {
      success: false,
      message: `Failed to send SMS: ${error.message}`,
      error: error.code
    };
  }
};

/**
 * Verify if a phone number is valid and can receive SMS
 * @param {String} phoneNumber - Phone number to verify
 * @returns {Promise<Boolean>} - Whether the phone number is valid
 */
exports.verifyPhoneNumber = async (phoneNumber) => {
  try {
    // If Twilio client is not initialized, return true for development
    if (!twilioClient) {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[TWILIO VERIFY MOCK] Phone number: ${phoneNumber} (assuming valid)`);
      }
      return true;
    }
    
    // Format phone number to E.164 format if needed
    let formattedNumber = phoneNumber;
    if (!phoneNumber.startsWith('+')) {
      // Assuming Nigerian number format
      if (phoneNumber.startsWith('0')) {
        formattedNumber = `+234${phoneNumber.substring(1)}`;
      } else {
        formattedNumber = `+${phoneNumber}`;
      }
    }
    
    // Use Twilio Lookup API to validate phone number (if available)
    const result = await twilioClient.lookups.v1.phoneNumbers(formattedNumber).fetch();
    
    return !!result.phoneNumber;
  } catch (error) {
    logError(error, 'smsService');
    
    // For development, assume phone number is valid
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[TWILIO VERIFY MOCK - ERROR] Phone number: ${phoneNumber}`);
      return true;
    }
    
    return false;
  }
};