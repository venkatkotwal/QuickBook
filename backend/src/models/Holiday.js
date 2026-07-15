import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
    isGlobal: { type: Boolean, default: false },
    description: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Holiday = mongoose.model('Holiday', holidaySchema);
export default Holiday;
