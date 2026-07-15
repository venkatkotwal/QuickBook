import Provider from '../models/Provider.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Holiday from '../models/Holiday.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { getDayName, generateTimeSlots } from '../utils/appointmentHelpers.js';
import { catchAsync } from '../utils/catchAsync.js';

const defaultWorkingHours = () => [
  { day: 'monday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'tuesday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'wednesday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'thursday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'friday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'saturday', isWorking: false, startTime: '09:00', endTime: '13:00' },
  { day: 'sunday', isWorking: false, startTime: '09:00', endTime: '13:00' },
];

export const getProviders = async (req, res) => {
  try {
    const { search, category, location, minRating, maxFee, sort, page = 1, limit = 12 } = req.query;
    const query = { isApproved: true };
    if (category) query.category = category;
    if (location) query.location = new RegExp(location, 'i');
    if (minRating) query.averageRating = { $gte: Number(minRating) };
    if (maxFee) query.consultationFee = { $lte: Number(maxFee) };

    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { averageRating: -1 };
    if (sort === 'experience') sortOption = { yearsOfExperience: -1 };
    if (sort === 'fee_low') sortOption = { consultationFee: 1 };
    if (sort === 'fee_high') sortOption = { consultationFee: -1 };

    let providers = await Provider.find(query)
      .populate('user', 'name email avatar phone')
      .sort(sortOption);

    if (search) {
      const term = search.toLowerCase();
      providers = providers.filter(
        (p) =>
          p.user?.name?.toLowerCase().includes(term) ||
          p.specialization?.toLowerCase().includes(term) ||
          p.location?.toLowerCase().includes(term)
      );
    }

    const total = providers.length;
    const skip = (page - 1) * limit;
    providers = providers.slice(skip, skip + Number(limit));

    return successResponse(res, { providers, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id).populate('user', 'name email avatar phone gender');
    if (!provider) return errorResponse(res, 'Provider not found', 404);
    const reviews = await Review.find({ provider: provider._id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);
    return successResponse(res, { provider, reviews });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getProviderAvailability = async (req, res) => {
  try {
    const { date } = req.query;
    const provider = await Provider.findById(req.params.id);
    if (!provider) return errorResponse(res, 'Provider not found', 404);

    const dayName = getDayName(date);
    const workingDay = provider.workingHours?.find((w) => w.day === dayName);
    if (!workingDay?.isWorking) return successResponse(res, { slots: [], message: 'Not a working day' });

    const holiday = await Holiday.findOne({
      date: { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) },
      $or: [{ isGlobal: true }, { provider: provider._id }],
    });
    if (holiday) return successResponse(res, { slots: [], message: 'Holiday' });

    const booked = await Appointment.find({
      provider: provider._id,
      date: { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) },
      status: { $nin: ['cancelled', 'rejected'] },
    });

    const slots = generateTimeSlots(
      workingDay.startTime,
      workingDay.endTime,
      provider.slotDuration,
      workingDay.breakStart,
      workingDay.breakEnd,
      booked
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date);
    if (selectedDate < today) {
      slots.forEach((s) => (s.available = false));
    } else if (selectedDate.toDateString() === new Date().toDateString()) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      slots.forEach((s) => {
        const [h, m] = s.startTime.split(':').map(Number);
        if (h * 60 + m <= currentMinutes) s.available = false;
      });
    }

    return successResponse(res, { slots, workingHours: workingDay });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const updateProviderProfile = async (req, res) => {
  try {
    const provider = await Provider.findOne({ user: req.user._id });
    if (!provider) return errorResponse(res, 'Provider profile not found', 404);
    const allowed = ['specialization', 'qualifications', 'biography', 'yearsOfExperience', 'consultationFee', 'location', 'category', 'workingHours', 'slotDuration', 'isAvailable'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) provider[field] = req.body[field];
    });
    await provider.save();
    return successResponse(res, provider, 'Provider profile updated');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getMyProviderProfile = catchAsync(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id }).populate('user', 'name email avatar phone');
  if (!provider) return errorResponse(res, 'Provider profile not found', 404);
  return successResponse(res, provider);
});

export const createProvider = async (req, res) => {
  try {
    const { userId, ...data } = req.body;
    const user = await User.findById(userId);
    if (!user) return errorResponse(res, 'User not found', 404);
    user.role = 'provider';
    await user.save();
    const provider = await Provider.create({
      user: userId,
      workingHours: defaultWorkingHours(),
      isApproved: true,
      ...data,
    });
    return successResponse(res, provider, 'Provider created', 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const adminUpdateProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('user', 'name email');
    if (!provider) return errorResponse(res, 'Provider not found', 404);
    return successResponse(res, provider, 'Provider updated');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const deleteProvider = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);
    if (!provider) return errorResponse(res, 'Provider not found', 404);
    await User.findByIdAndUpdate(provider.user, { role: 'user' });
    await provider.deleteOne();
    return successResponse(res, null, 'Provider removed');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const approveProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(req.params.id, { isApproved: req.body.approved }, { new: true });
    if (!provider) return errorResponse(res, 'Provider not found', 404);
    return successResponse(res, provider, req.body.approved ? 'Provider approved' : 'Provider rejected');
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAllProvidersAdmin = async (req, res) => {
  try {
    const { search, page = 1, limit = 10, approved } = req.query;
    const query = {};
    if (approved !== undefined) query.isApproved = approved === 'true';
    const providers = await Provider.find(query)
      .populate('user', 'name email phone avatar isActive')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const filtered = search
      ? providers.filter((p) => p.user?.name?.toLowerCase().includes(search.toLowerCase()) || p.specialization?.toLowerCase().includes(search.toLowerCase()))
      : providers;
    const total = await Provider.countDocuments(query);
    return successResponse(res, { providers: filtered, total, page: Number(page) });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
