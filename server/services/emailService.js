// server/services/emailService.js
const axios = require('axios');
const { mailjet } = require('../config/keys');
const { logError, logInfo } = require('../utils/errorLogger');

// Initialize Mailjet client
let mailjetClient;
let mailjetConfigured = false;

const apiKey = process.env.MJ_APIKEY_PUBLIC || mailjet?.apiKey;
const apiSecret = process.env.MJ_APIKEY_PRIVATE || mailjet?.apiSecret;
const fromEmail = process.env.MJ_SENDER_EMAIL || mailjet?.fromEmail;

try {
  // Check if all required Mailjet credentials are available
  if (apiKey && apiSecret && fromEmail) {
    mailjetConfigured = true;
    logInfo('Mailjet configuration loaded successfully', 'emailService');
  } else {
    console.log('Mailjet credentials not configured. Email functionality will be disabled.');
  }
} catch (error) {
  console.log('Email Service: Optional - service disabled');
}

/**
 * Send email using Mailjet
 * @param {String} to - Recipient email address
 * @param {String} subject - Email subject
 * @param {String} text - Plain text email content
 * @param {String} html - HTML email content (optional)
 * @returns {Promise<Object>} - Email delivery result
 */
exports.sendEmail = async (to, subject, text, html = null) => {
  try {
    // If Mailjet isn't configured, log and return
    if (!mailjetConfigured) {
      logError(new Error('Cannot send email: Mailjet not configured'), 'emailService');
      
      // For development/testing, log the email that would have been sent
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[MAILJET EMAIL MOCK] To: ${to}, Subject: ${subject}, Message: ${text}`);
      }
      
      return {
        success: false,
        message: 'Email service not available'
      };
    }
    
    // Prepare email data for Mailjet API
    const emailData = {
      Messages: [
        {
          From: {
            Email: mailjet.fromEmail,
            Name: mailjet.fromName || 'Axe-up Pizzeria'
          },
          To: [
            {
              Email: to
            }
          ],
          Subject: subject,
          TextPart: text,
          HTMLPart: html || text.replace(/\n/g, '<br>')
        }
      ]
    };
    
    // Send email via Mailjet API
    const response = await axios.post(
      'https://api.mailjet.com/v3.1/send',
      emailData,
      {
        auth: {
          username: mailjet.apiKey,
          password: mailjet.apiSecret
        },
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    logInfo(`Email sent successfully to ${to}`, 'emailService');
    
    return {
      success: true,
      messageId: response.data.Messages[0].To[0].MessageID
    };
  } catch (error) {
    logError(error, 'emailService');
    
    // For development/testing, log the email that would have been sent
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[MAILJET EMAIL MOCK - ERROR] To: ${to}, Subject: ${subject}, Message: ${text}`);
      console.error('Mailjet Error:', error.message);
    }
    
    return {
      success: false,
      message: `Failed to send email: ${error.message}`,
      error: error.response?.data || error.message
    };
  }
};

/**
 * Send email with template using Mailjet
 * @param {String} to - Recipient email address
 * @param {Number} templateId - Mailjet template ID
 * @param {Object} variables - Template variables
 * @param {String} subject - Email subject
 * @returns {Promise<Object>} - Email delivery result
 */
exports.sendTemplateEmail = async (to, templateId, variables, subject) => {
  try {
    // If Mailjet isn't configured, log and return
    if (!mailjetConfigured) {
      logError(new Error('Cannot send template email: Mailjet not configured'), 'emailService');
      
      // For development/testing, log the email that would have been sent
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[MAILJET TEMPLATE EMAIL MOCK] To: ${to}, Template: ${templateId}, Variables: ${JSON.stringify(variables)}`);
      }
      
      return {
        success: false,
        message: 'Email service not available'
      };
    }
    
    // Prepare email data for Mailjet API
    const emailData = {
      Messages: [
        {
          From: {
            Email: mailjet.fromEmail,
            Name: mailjet.fromName || 'Axe-up Pizzeria'
          },
          To: [
            {
              Email: to
            }
          ],
          TemplateID: templateId,
          TemplateLanguage: true,
          Subject: subject,
          Variables: variables
        }
      ]
    };
    
    // Send email via Mailjet API
    const response = await axios.post(
      'https://api.mailjet.com/v3.1/send',
      emailData,
      {
        auth: {
          username: mailjet.apiKey,
          password: mailjet.apiSecret
        },
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    logInfo(`Template email sent successfully to ${to}`, 'emailService');
    
    return {
      success: true,
      messageId: response.data.Messages[0].To[0].MessageID
    };
  } catch (error) {
    logError(error, 'emailService');
    
    // For development/testing, log the email that would have been sent
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[MAILJET TEMPLATE EMAIL MOCK - ERROR] To: ${to}, Template: ${templateId}`);
      console.error('Mailjet Error:', error.message);
    }
    
    return {
      success: false,
      message: `Failed to send template email: ${error.message}`,
      error: error.response?.data || error.message
    };
  }
};

/**
 * Send welcome email to new user
 * @param {Object} user - User object
 * @returns {Promise<Object>} - Email delivery result
 */
exports.sendWelcomeEmail = async (user) => {
  const subject = 'Welcome to Axe-up Pizzeria!';
  const text = `Dear ${user.firstName},
  
Welcome to Axe-up Pizzeria! Your account has been successfully created. You can now enjoy ordering delicious pizzas from our menu.

Thank you for choosing Axe-up Pizzeria!

Best regards,
The Axe-up Pizzeria Team`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #e53935; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">Welcome to Axe-up Pizzeria!</h1>
      </div>
      <div style="padding: 20px; border: 1px solid #e0e0e0; border-top: none;">
        <p>Dear ${user.firstName},</p>
        <p>Welcome to Axe-up Pizzeria! Your account has been successfully created. You can now enjoy ordering delicious pizzas from our menu.</p>
        <p>Thank you for choosing Axe-up Pizzeria!</p>
        <p>Best regards,<br>The Axe-up Pizzeria Team</p>
      </div>
      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #757575;">
        <p>© ${new Date().getFullYear()} Axe-up Pizzeria. All rights reserved.</p>
      </div>
    </div>
  `;

  return await exports.sendEmail(user.email, subject, text, html);
};

/**
 * Send password reset email
 * @param {String} email - User email address
 * @param {String} resetUrl - Password reset URL
 * @param {String} firstName - User first name
 * @returns {Promise<Object>} - Email delivery result
 */
exports.sendPasswordResetEmail = async (email, resetUrl, firstName) => {
  const subject = 'Password Reset - Axe-up Pizzeria';
  const text = `Dear ${firstName},
  
You have requested to reset your password. Please click on the link below to reset your password:

${resetUrl}

This link will expire in 1 hour.

If you did not request this, please ignore this email and your password will remain unchanged.

Best regards,
The Axe-up Pizzeria Team`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #e53935; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">Password Reset</h1>
      </div>
      <div style="padding: 20px; border: 1px solid #e0e0e0; border-top: none;">
        <p>Dear ${firstName},</p>
        <p>You have requested to reset your password. Please click on the link below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #e53935; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Reset Password</a>
        </div>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
        <p>Best regards,<br>The Axe-up Pizzeria Team</p>
      </div>
      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #757575;">
        <p>© ${new Date().getFullYear()} Axe-up Pizzeria. All rights reserved.</p>
      </div>
    </div>
  `;

  return await exports.sendEmail(email, subject, text, html);
};

/**
 * Send order confirmation email
 * @param {Object} user - User object
 * @param {Object} order - Order object
 * @returns {Promise<Object>} - Email delivery result
 */
exports.sendOrderConfirmationEmail = async (user, order) => {
  const subject = `Order Confirmation - #${order.orderNumber}`;
  
  // Build item list for plain text email
  let itemListText = '';
  order.items.forEach(item => {
    itemListText += `- ${item.quantity}x ${item.name} (${item.size}): ${item.totalPrice}\n`;
    if (item.customizations && item.customizations.length > 0) {
      item.customizations.forEach(customization => {
        itemListText += `  • ${customization.name}: +${customization.price}\n`;
      });
    }
  });
  
  const text = `Dear ${user.firstName},
  
Thank you for your order! We're preparing your delicious pizza and will deliver it to you soon.

Order #: ${order.orderNumber}
Order Date: ${new Date(order.createdAt).toLocaleString()}
Delivery Address: ${order.deliveryAddress.address}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state}
Estimated Delivery: ${new Date(order.estimatedDeliveryTime).toLocaleString()}

ORDER SUMMARY:
${itemListText}
Subtotal: ${order.subtotal}
Delivery Fee: ${order.deliveryFee}
Tax: ${order.tax}
Total: ${order.total}

Payment Method: ${order.paymentMethod.replace('_', ' ').toUpperCase()}
Payment Status: ${order.paymentStatus.toUpperCase()}

You can track your order status on our website or mobile app.

Thank you for choosing Axe-up Pizzeria!

Best regards,
The Axe-up Pizzeria Team`;

  // Build item list for HTML email
  let itemListHtml = '';
  order.items.forEach(item => {
    itemListHtml += `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">${item.quantity}x ${item.name} (${item.size})</td>
        <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0; text-align: right;">${item.totalPrice}</td>
      </tr>
    `;
    if (item.customizations && item.customizations.length > 0) {
      item.customizations.forEach(customization => {
        itemListHtml += `
          <tr>
            <td style="padding: 4px 0 4px 20px; font-size: 12px; color: #757575;">• ${customization.name}</td>
            <td style="padding: 4px 0; font-size: 12px; color: #757575; text-align: right;">+${customization.price}</td>
          </tr>
        `;
      });
    }
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #e53935; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">Order Confirmation</h1>
        <p style="color: white; margin: 10px 0 0 0; font-size: 18px;">Order #${order.orderNumber}</p>
      </div>
      <div style="padding: 20px; border: 1px solid #e0e0e0; border-top: none;">
        <p>Dear ${user.firstName},</p>
        <p>Thank you for your order! We're preparing your delicious pizza and will deliver it to you soon.</p>
        
        <div style="background-color: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0;"><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
          <p style="margin: 8px 0;"><strong>Delivery Address:</strong> ${order.deliveryAddress.address}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state}</p>
          <p style="margin: 0;"><strong>Estimated Delivery:</strong> ${new Date(order.estimatedDeliveryTime).toLocaleString()}</p>
        </div>
        
        <h2 style="border-bottom: 2px solid #e53935; padding-bottom: 8px; color: #e53935;">Order Summary</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            ${itemListHtml}
            <tr>
              <td style="padding: 12px 0 8px 0;"><strong>Subtotal</strong></td>
              <td style="padding: 12px 0 8px 0; text-align: right;"><strong>${order.subtotal}</strong></td>
            </tr>
            <tr>
              <td style="padding: 8px 0;">Delivery Fee</td>
              <td style="padding: 8px 0; text-align: right;">${order.deliveryFee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;">Tax</td>
              <td style="padding: 8px 0; text-align: right;">${order.tax}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; font-size: 18px;"><strong>Total</strong></td>
              <td style="padding: 12px 0; font-size: 18px; text-align: right; color: #e53935;"><strong>${order.total}</strong></td>
            </tr>
          </tbody>
        </table>
        
        <div style="background-color: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0;"><strong>Payment Method:</strong> ${order.paymentMethod.replace('_', ' ').toUpperCase()}</p>
          <p style="margin: 8px 0 0 0;"><strong>Payment Status:</strong> ${order.paymentStatus.toUpperCase()}</p>
        </div>
        
        <p>You can track your order status on our website or mobile app.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="#" style="background-color: #e53935; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Track Your Order</a>
        </div>
        
        <p>Thank you for choosing Axe-up Pizzeria!</p>
        <p>Best regards,<br>The Axe-up Pizzeria Team</p>
      </div>
      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #757575;">
        <p>© ${new Date().getFullYear()} Axe-up Pizzeria. All rights reserved.</p>
      </div>
    </div>
  `;

  return await exports.sendEmail(user.email, subject, text, html);
};