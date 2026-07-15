import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Appointment from '../models/Appointment.js';
import Holiday from '../models/Holiday.js';
import AuditLog from '../models/AuditLog.js';
import SystemSettings from '../models/SystemSettings.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getAdminDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 86400000);
    const weekAgo = new Date(today.getTime() - 7 * 86400000);
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const [totalUsers, totalProviders, todayAppointments, weeklyBookings, monthlyBookings, completed, cancelled, pending] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Provider.countDocuments({ isApproved: true }),
      Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      Appointment.countDocuments({ createdAt: { $gte: weekAgo } }),
      Appointment.countDocuments({ createdAt: { $gte: monthAgo } }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ status: 'pending' }),
    ]);

    const bookingTrend = await Appointment.aggregate([
      { $match: { createdAt: { $gte: monthAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const statusBreakdown = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const topProviders = await Appointment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$provider', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'providers', localField: '_id', foreignField: '_id', as: 'provider' } },
      { $unwind: '$provider' },
      { $lookup: { from: 'users', localField: 'provider.user', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { name: '$user.name', count: 1, specialization: '$provider.specialization' } },
    ]);

    return successResponse(res, {
      stats: { totalUsers, totalProviders, todayAppointments, weeklyBookings, monthlyBookings, completed, cancelled, pending },
      bookingTrend,
      statusBreakdown,
      topProviders,
    });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { search, role, page = 1, limit = 10, isActive } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(query);
    return successResponse(res, { users, total, page: Number(page) });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, user, 'User updated');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    await user.deleteOne();
    return successResponse(res, null, 'User deleted');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    user.isActive = !user.isActive;
    await user.save();
    return successResponse(res, user, user.isActive ? 'User activated' : 'User deactivated');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getHolidays = catchAsync(async (req, res) => {
  const holidays = await Holiday.find().populate('provider', 'specialization').sort({ date: 1 });
  return successResponse(res, holidays);
});

export const createHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.create({ ...req.body, createdBy: req.user._id });
    return successResponse(res, holiday, 'Holiday created', 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const deleteHoliday = catchAsync(async (req, res) => {
  await Holiday.findByIdAndDelete(req.params.id);
  return successResponse(res, null, 'Holiday deleted');
});

export const getAuditLogs = catchAsync(async (req, res) => {
  const logs = await AuditLog.find().populate('admin', 'name email').sort({ createdAt: -1 }).limit(100);
  return successResponse(res, logs);
});

export const getSettings = catchAsync(async (req, res) => {
  let settings = await SystemSettings.findOne();
  if (!settings) settings = await SystemSettings.create({});
  return successResponse(res, settings);
});

export const updateSettings = catchAsync(async (req, res) => {
  let settings = await SystemSettings.findOne();
  if (!settings) settings = await SystemSettings.create(req.body);
  else {
    Object.assign(settings, req.body);
    await settings.save();
  }
  return successResponse(res, settings, 'Settings updated');
});

export const getReports = async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    let startDate = new Date();
    if (period === 'daily') startDate.setDate(startDate.getDate() - 1);
    else if (period === 'weekly') startDate.setDate(startDate.getDate() - 7);
    else if (period === 'monthly') startDate.setMonth(startDate.getMonth() - 1);
    else if (period === 'yearly') startDate.setFullYear(startDate.getFullYear() - 1);

    const appointments = await Appointment.find({ createdAt: { $gte: startDate } });
    const total = appointments.length;
    const completed = appointments.filter((a) => a.status === 'completed').length;
    const cancelled = appointments.filter((a) => a.status === 'cancelled').length;

    const byProvider = await Appointment.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$provider', total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } },
      { $lookup: { from: 'providers', localField: '_id', foreignField: '_id', as: 'provider' } },
      { $unwind: '$provider' },
      { $lookup: { from: 'users', localField: 'provider.user', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { name: '$user.name', total: 1, completed: 1 } },
    ]);

    return successResponse(res, {
      period,
      summary: {
        total,
        completed,
        cancelled,
        completionRate: total ? Math.round((completed / total) * 100) : 0,
        cancellationRate: total ? Math.round((cancelled / total) * 100) : 0,
      },
      byProvider,
      appointments: appointments.slice(0, 50),
    });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const exportReportCSV = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('user', 'name email')
      .populate({ path: 'provider', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 })
      .limit(500);

    const headers = 'Booking ID,User,Provider,Date,Time,Status,Fee\n';
    const rows = appointments.map((a) =>
      `${a.bookingId},${a.user?.name || ''},${a.provider?.user?.name || ''},${new Date(a.date).toDateString()},${a.startTime},${a.status},${a.consultationFee}`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=appointments-report.csv');
    res.send(headers + rows);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
