import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'completed', 'cancelled', 'rescheduled', 'rejected'],
      default: 'pending',
    },
    consultationFee: { type: Number, default: 0 },
    qrCode: { type: String, default: '' },
    cancelledBy: { type: String, enum: ['user', 'provider', 'admin', ''], default: '' },
    cancellationReason: { type: String, default: '' },
    rescheduledFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

appointmentSchema.index({ date: 1, provider: 1, startTime: 1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
