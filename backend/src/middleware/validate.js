import { errorResponse } from '../utils/apiResponse.js';

export const validateRegister = (req, res, next) => {
  const { name, email, phone, password } = req.body;
  const errors = [];
  if (!name?.trim()) errors.push('Name is required');
  if (!email?.trim()) errors.push('Email is required');
  if (!phone?.trim()) errors.push('Phone is required');
  if (!password || password.length < 8) errors.push('Password must be at least 8 characters');
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password || '')) {
    errors.push('Password must contain uppercase, lowercase, and number');
  }
  if (errors.length) return errorResponse(res, 'Validation failed', 400, errors);
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return errorResponse(res, 'Email and password are required', 400);
  }
  next();
};
