import CryptoJS from 'crypto-js';

// Generate a random salt
export const generateSalt = () => {
  return CryptoJS.lib.WordArray.random(256/8).toString(CryptoJS.enc.Hex);
};

// Hash password with salt using PBKDF2
export const hashPassword = (password, salt) => {
  return CryptoJS.PBKDF2(password, salt, {
    keySize: 256/32,
    iterations: 10000,
    hasher: CryptoJS.algo.SHA256
  }).toString(CryptoJS.enc.Hex);
};

// Secure password hashing for client-side
export const secureHashPassword = (password) => {
  const salt = generateSalt();
  const hash = hashPassword(password, salt);
  return {
    hash,
    salt
  };
};

// Validate password strength
export const validatePasswordStrength = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const errors = [];

  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long`);
  }
  if (!hasUpperCase) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!hasLowerCase) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!hasNumbers) {
    errors.push('Password must contain at least one number');
  }
  if (!hasSpecialChar) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Generate secure random token
export const generateSecureToken = () => {
  return CryptoJS.lib.WordArray.random(256/8).toString(CryptoJS.enc.Hex);
};

// Sanitize input to prevent XSS
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Validate email format
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Check for common SQL injection patterns
export const detectSQLInjection = (input) => {
  if (typeof input !== 'string') return false;

  const sqlPatterns = [
    /('|(\\')|(;)|(\-\-)|(%27)|(\\x27)|(\\x22)|(\*|%2a)/i,
    /(union|select|insert|delete|update|drop|create|alter|exec|execute)/i,
    /(script|javascript|vbscript|onload|onerror|onclick)/i
  ];

  return sqlPatterns.some(pattern => pattern.test(input));
};