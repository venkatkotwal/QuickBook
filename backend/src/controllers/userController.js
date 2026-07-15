import User from '../models/User.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  return successResponse(res, user);
});

export const updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'gender', 'address', 'dateOfBirth', 'avatar'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    return successResponse(res, user, 'Profile updated');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return errorResponse(res, 'Current password is incorrect', 400);
    }
    user.password = newPassword;
    await user.save();
    return successResponse(res, null, 'Password changed successfully');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
