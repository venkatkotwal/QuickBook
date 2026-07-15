import Notification from '../models/Notification.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
    return successResponse(res, { notifications, unreadCount });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return errorResponse(res, 'Notification not found', 404);
    return successResponse(res, notification);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const markAllAsRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  return successResponse(res, null, 'All notifications marked as read');
});

export const deleteNotification = catchAsync(async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  return successResponse(res, null, 'Notification deleted');
});

export const clearOldNotifications = catchAsync(async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  await Notification.deleteMany({ user: req.user._id, createdAt: { $lt: thirtyDaysAgo } });
  return successResponse(res, null, 'Old notifications cleared');
});
