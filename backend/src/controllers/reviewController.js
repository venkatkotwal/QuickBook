import Review from '../models/Review.js';
import Provider from '../models/Provider.js';
import Appointment from '../models/Appointment.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const createReview = async (req, res) => {
  try {
    const { providerId, appointmentId, rating, comment } = req.body;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment || appointment.user.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Invalid appointment', 400);
    }
    if (appointment.status !== 'completed') {
      return errorResponse(res, 'Can only review completed appointments', 400);
    }

    const review = await Review.create({
      user: req.user._id,
      provider: providerId,
      appointment: appointmentId,
      rating,
      comment,
    });

    const stats = await Review.aggregate([
      { $match: { provider: review.provider } },
      { $group: { _id: '$provider', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats.length) {
      await Provider.findByIdAndUpdate(providerId, {
        averageRating: Math.round(stats[0].avgRating * 10) / 10,
        totalReviews: stats[0].count,
      });
    }

    return successResponse(res, review, 'Review submitted', 201);
  } catch (error) {
    if (error.code === 11000) return errorResponse(res, 'Already reviewed this appointment', 400);
    return errorResponse(res, error.message, 500);
  }
};

export const getProviderReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ provider: req.params.providerId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  return successResponse(res, reviews);
});
