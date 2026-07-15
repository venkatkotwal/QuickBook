import Appointment from '../models/Appointment.js';
import Provider from '../models/Provider.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Holiday from '../models/Holiday.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { generateBookingId, generateQRCode, getDayName } from '../utils/appointmentHelpers.js';
import { sendBookingConfirmation } from '../utils/email.js';

const createNotification = async (userId, title, message, type, relatedId) => {
  await Notification.create({ user: userId, title, message, type, relatedId, relatedModel: 'Appointment' });
};

export const bookAppointment = async (req, res) => {
  try {
    const { providerId, date, startTime, endTime, reason } = req.body;
    const provider = await Provider.findById(providerId).populate('user');
    if (!provider || !provider.isApproved) return errorResponse(res, 'Provider not available', 400);

    const appointmentDate = new Date(date);
    const dayName = getDayName(date);
    const workingDay = provider.workingHours?.find((w) => w.day === dayName);
    if (!workingDay?.isWorking) return errorResponse(res, 'Provider not available on this day', 400);

    const holiday = await Holiday.findOne({
      date: { $gte: appointmentDate, $lt: new Date(appointmentDate.getTime() + 86400000) },
      $or: [{ isGlobal: true }, { provider: provider._id }],
    });
    if (holiday) return errorResponse(res, 'Selected date is a holiday', 400);

    const existing = await Appointment.findOne({
      provider: providerId,
      date: { $gte: appointmentDate, $lt: new Date(appointmentDate.getTime() + 86400000) },
      startTime,
      status: { $nin: ['cancelled', 'rejected'] },
    });
    if (existing) return errorResponse(res, 'Time slot already booked', 400);

    const bookingId = generateBookingId();
    const appointment = await Appointment.create({
      bookingId,
      user: req.user._id,
      provider: providerId,
      date: appointmentDate,
      startTime,
      endTime,
      reason,
      consultationFee: provider.consultationFee,
      status: 'pending',
    });

    appointment.qrCode = await generateQRCode({ bookingId, date, startTime, provider: provider.user?.name });
    await appointment.save();

    await createNotification(
      req.user._id,
      'Booking Confirmed',
      `Your appointment ${bookingId} has been booked.`,
      'booking',
      appointment._id
    );
    if (provider.user) {
      await createNotification(
        provider.user._id,
        'New Appointment Request',
        `New appointment request ${bookingId}`,
        'booking',
        appointment._id
      );
    }

    const user = await User.findById(req.user._id);
    await sendBookingConfirmation(user, appointment, provider);

    const populated = await Appointment.findById(appointment._id)
      .populate('user', 'name email phone')
      .populate({ path: 'provider', populate: { path: 'user', select: 'name email avatar' } });

    if (req.io) req.io.emit('appointment:new', populated);
    return successResponse(res, populated, 'Appointment booked successfully', 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getMyAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { user: req.user._id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .populate({ path: 'provider', populate: { path: 'user', select: 'name avatar specialization' } })
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Appointment.countDocuments(query);
    return successResponse(res, { appointments, total });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getProviderAppointments = async (req, res) => {
  try {
    const provider = await Provider.findOne({ user: req.user._id });
    if (!provider) return errorResponse(res, 'Provider profile not found', 404);

    const { status, date } = req.query;
    const query = { provider: provider._id };
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      query.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
    }

    const appointments = await Appointment.find(query)
      .populate('user', 'name email phone avatar')
      .sort({ date: 1, startTime: 1 });

    return successResponse(res, appointments);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const appointment = await Appointment.findById(req.params.id).populate('provider');
    if (!appointment) return errorResponse(res, 'Appointment not found', 404);

    if (req.user.role === 'provider') {
      const provider = await Provider.findOne({ user: req.user._id });
      if (!provider || appointment.provider._id.toString() !== provider._id.toString()) {
        return errorResponse(res, 'Not authorized', 403);
      }
    }

    appointment.status = status;
    if (notes) appointment.notes = notes;
    await appointment.save();

    await createNotification(
      appointment.user,
      'Appointment Updated',
      `Your appointment ${appointment.bookingId} is now ${status}`,
      status === 'cancelled' ? 'cancellation' : 'approval',
      appointment._id
    );

    const populated = await Appointment.findById(appointment._id)
      .populate('user', 'name email')
      .populate({ path: 'provider', populate: { path: 'user', select: 'name' } });

    if (req.io) req.io.emit('appointment:update', populated);
    return successResponse(res, populated, 'Appointment updated');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return errorResponse(res, 'Appointment not found', 404);

    if (req.user.role === 'user' && appointment.user.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Not authorized', 403);
    }

    appointment.status = 'cancelled';
    appointment.cancelledBy = req.user.role;
    appointment.cancellationReason = req.body.reason || '';
    await appointment.save();

    await createNotification(appointment.user, 'Appointment Cancelled', `Appointment ${appointment.bookingId} cancelled`, 'cancellation', appointment._id);
    return successResponse(res, appointment, 'Appointment cancelled');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const rescheduleAppointment = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;
    const oldAppointment = await Appointment.findById(req.params.id);
    if (!oldAppointment) return errorResponse(res, 'Appointment not found', 404);

    const existing = await Appointment.findOne({
      provider: oldAppointment.provider,
      date: { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) },
      startTime,
      status: { $nin: ['cancelled', 'rejected'] },
      _id: { $ne: oldAppointment._id },
    });
    if (existing) return errorResponse(res, 'Time slot not available', 400);

    oldAppointment.status = 'rescheduled';
    await oldAppointment.save();

    const bookingId = generateBookingId();
    const newAppointment = await Appointment.create({
      bookingId,
      user: oldAppointment.user,
      provider: oldAppointment.provider,
      date: new Date(date),
      startTime,
      endTime,
      reason: oldAppointment.reason,
      consultationFee: oldAppointment.consultationFee,
      status: 'pending',
      rescheduledFrom: oldAppointment._id,
    });

    await createNotification(oldAppointment.user, 'Appointment Rescheduled', `Appointment rescheduled to ${date} ${startTime}`, 'reschedule', newAppointment._id);
    return successResponse(res, newAppointment, 'Appointment rescheduled');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAllAppointmentsAdmin = async (req, res) => {
  try {
    const { status, provider, user, bookingId, date, page = 1, limit = 15 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (provider) query.provider = provider;
    if (user) query.user = user;
    if (bookingId) query.bookingId = new RegExp(bookingId, 'i');
    if (date) {
      const d = new Date(date);
      query.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
    }

    const appointments = await Appointment.find(query)
      .populate('user', 'name email phone')
      .populate({ path: 'provider', populate: { path: 'user', select: 'name specialization' } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Appointment.countDocuments(query);
    return successResponse(res, { appointments, total });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('user', 'name email phone avatar')
      .populate({ path: 'provider', populate: { path: 'user', select: 'name avatar specialization' } });
    if (!appointment) return errorResponse(res, 'Appointment not found', 404);
    return successResponse(res, appointment);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getUserDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const [total, upcoming, completed, cancelled, pending] = await Promise.all([
      Appointment.countDocuments({ user: userId }),
      Appointment.countDocuments({ user: userId, status: { $in: ['pending', 'approved'] }, date: { $gte: new Date() } }),
      Appointment.countDocuments({ user: userId, status: 'completed' }),
      Appointment.countDocuments({ user: userId, status: 'cancelled' }),
      Appointment.countDocuments({ user: userId, status: 'pending' }),
    ]);

    const recent = await Appointment.find({ user: userId })
      .populate({ path: 'provider', populate: { path: 'user', select: 'name avatar' } })
      .sort({ createdAt: -1 })
      .limit(5);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyTrend = await Appointment.aggregate([
      { $match: { user: userId, createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return successResponse(res, { stats: { total, upcoming, completed, cancelled, pending }, recent, monthlyTrend });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getProviderDashboardStats = async (req, res) => {
  try {
    const provider = await Provider.findOne({ user: req.user._id });
    if (!provider) return errorResponse(res, 'Provider not found', 404);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 86400000);

    const [todayCount, upcoming, completed, cancelled, pending] = await Promise.all([
      Appointment.countDocuments({ provider: provider._id, date: { $gte: today, $lt: tomorrow }, status: { $nin: ['cancelled', 'rejected'] } }),
      Appointment.countDocuments({ provider: provider._id, status: { $in: ['pending', 'approved'] }, date: { $gte: new Date() } }),
      Appointment.countDocuments({ provider: provider._id, status: 'completed' }),
      Appointment.countDocuments({ provider: provider._id, status: 'cancelled' }),
      Appointment.countDocuments({ provider: provider._id, status: 'pending' }),
    ]);

    const todayAppointments = await Appointment.find({
      provider: provider._id,
      date: { $gte: today, $lt: tomorrow },
    }).populate('user', 'name phone avatar').sort({ startTime: 1 });

    const monthlyTrend = await Appointment.aggregate([
      { $match: { provider: provider._id } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return successResponse(res, {
      stats: { today: todayCount, upcoming, completed, cancelled, pending },
      todayAppointments,
      monthlyTrend,
    });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
