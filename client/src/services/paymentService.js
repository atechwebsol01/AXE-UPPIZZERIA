// client/src/services/paymentService.js
import api from './api';

export const initializePaystackPayment = async (paymentData) => {
  const response = await api.post('/payments/paystack/initialize', paymentData);
  return response.data;
};

export const verifyPaystackPayment = async (reference, orderId) => {
  const response = await api.post('/payments/paystack/verify', { reference, orderId });
  return response.data;
};

export const initializeFlutterwavePayment = async (paymentData) => {
  const response = await api.post('/payments/flutterwave/initialize', paymentData);
  return response.data;
};

export const verifyFlutterwavePayment = async (transactionId, orderId) => {
  const response = await api.post('/payments/flutterwave/verify', { transactionId, orderId });
  return response.data;
};

export const initializeBankTransfer = async (orderId) => {
  const response = await api.post('/payments/bank-transfer/initialize', { orderId });
  return response.data;
};

export const verifyBankTransfer = async (orderId, reference) => {
  const response = await api.post('/payments/bank-transfer/verify', { orderId, reference });
  return response.data;
};

export const initializeCashOnDelivery = async (orderId) => {
  const response = await api.post('/payments/cash-on-delivery/initialize', { orderId });
  return response.data;
};

export const initializeCryptoPayment = async (orderId, currency) => {
  const response = await api.post('/payments/crypto/initialize', { orderId, currency });
  return response.data;
};

export const validatePromoCode = async (code) => {
  const response = await api.post('/payments/promo-code/validate', { code });
  return response.data;
};

export const getPaymentMethods = async () => {
  const response = await api.get('/payments/methods');
  return response.data;
};