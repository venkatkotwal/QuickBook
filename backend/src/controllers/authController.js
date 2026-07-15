import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import { sendTokenResponse, generateAccessToken } from '../utils/generateToken.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { sendPasswordResetOTP } from '../utils/email.js';
import { catchAsync } from '../utils/catchAsync.js';

export const register = async (req, res) => {
  try {
    const { name, email, phone, gender, address, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return errorResponse(res, 'Email already registered', 400);

    const userRole = role === 'provider' ? 'provider' : 'user';
    const user = await User.create({ name, email, phone, gender, address, password, role: userRole });

    if (userRole === 'provider') {
      const { specialization, qualifications, biography, yearsOfExperience, consultationFee, location, category } = req.body;
      await Provider.create({
        user: user._id,
        specialization: specialization || 'General',
        qualifications: qualifications || '',
        biography: biography || '',
        yearsOfExperience: yearsOfExperience || 0,
        consultationFee: consultationFee || 0,
        location: location || '',
        category: category || 'doctor',
        isApproved: false,
      });
    }

    sendTokenResponse(user, 201, res);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 'Invalid email or password', 401);
    }
    if (!user.isActive) return errorResponse(res, 'Account is deactivated', 403);
    sendTokenResponse(user, 200, res);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return errorResponse(res, 'No refresh token', 401);
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) return errorResponse(res, 'Invalid refresh token', 401);
    const accessToken = generateAccessToken(user._id, user.role);
    return successResponse(res, { accessToken }, 'Token refreshed');
  } catch {
    return errorResponse(res, 'Invalid refresh token', 401);
  }
};

export const logout = catchAsync(async (req, res) => {
  res.cookie('refreshToken', '', { httpOnly: true, expires: new Date(0) });
  return successResponse(res, null, 'Logged out successfully');
});

export const getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  let providerProfile = null;
  if (user.role === 'provider') {
    providerProfile = await Provider.findOne({ user: user._id });
  }
  return successResponse(res, { user, providerProfile });
});

export const forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return errorResponse(res, 'No user found with that email', 404);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpire = Date.now() + 10 * 60 * 1000;
    await user.save();
    await sendPasswordResetOTP(user, otp);
    return successResponse(res, null, 'OTP sent to email');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({
      email,
      resetPasswordOTP: otp,
      resetPasswordOTPExpire: { $gt: Date.now() },
    }).select('+password');
    if (!user) return errorResponse(res, 'Invalid or expired OTP', 400);
    user.password = newPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpire = undefined;
    await user.save();
    return successResponse(res, null, 'Password reset successful');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
