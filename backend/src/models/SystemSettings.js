import mongoose from 'mongoose';

const systemSettingsSchema = new mongoose.Schema(
  {
    appName: { type: String, default: 'QuickBook' },
    slotDuration: { type: Number, default: 30 },
    maxAdvanceBookingDays: { type: Number, default: 30 },
    cancellationHours: { type: Number, default: 24 },
    enableEmailNotifications: { type: Boolean, default: true },
    enableSMSNotifications: { type: Boolean, default: false },
    darkModeDefault: { type: Boolean, default: false },
    defaultLanguage: { type: String, default: 'en' },
  },
  { timestamps: true }
);

const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
export default SystemSettings;
