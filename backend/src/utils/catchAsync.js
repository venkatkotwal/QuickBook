import { errorResponse } from './apiResponse.js';

export const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((error) => {
    console.error(error.stack);
    errorResponse(res, error.message || 'Server Error', 500);
  });
};
