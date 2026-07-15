import mongoose from 'mongoose';

const workingHoursSchema = new mongoose.Schema(
  {
    day: { type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] },
    isWorking: { type: Boolean, default: true },
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '17:00' },
    breakStart: { type: String, default: '12:00' },
    breakEnd: { type: String, default: '13:00' },
  },
  { _id: false }
);

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, required: true },
    qualifications: { type: String, default: '' },
    biography: { type: String, default: '' },
    yearsOfExperience: { type: Number, default: 0 },
    consultationFee: { type: Number, default: 0 },
    location: { type: String, default: '' },
    category: {
      type: String,
      enum: ['doctor', 'faculty', 'consultant', 'tutor', 'lawyer', 'other'],
      default: 'doctor',
    },
    workingHours: [workingHoursSchema],
    slotDuration: { type: Number, default: 30 },
    isApproved: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

providerSchema.index({ specialization: 'text', location: 'text' });

const Provider = mongoose.model('Provider', providerSchema);
export default Provider;
