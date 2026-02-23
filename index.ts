// Export all services
export { authService } from './authService';
export { paymentService } from './paymentService';
export { storageService } from './storageService';
export { validationService } from './validationService';
export { logger, performanceMonitor, logComponentError } from './loggingService';

// Re-export validation functions for convenience
export {
  validatePhoneNumber,
  validateEmail,
  validatePassword,
  validateOTP,
  validateName,
  validateAddress,
  validateOrderAmount,
  validatePromoCode,
  validateReview,
  sanitizeInput,
  sanitizeObject,
  normalizeString,
  checkRateLimit,
  clearRateLimit,
  validateForm,
} from './validationService';
