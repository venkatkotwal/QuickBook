import QRCode from 'qrcode';

export const generateBookingId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BK-${timestamp}-${random}`;
};

export const generateQRCode = async (data) => {
  try {
    return await QRCode.toDataURL(JSON.stringify(data));
  } catch {
    return '';
  }
};

export const getDayName = (date) => {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date(date).getDay()];
};

export const timeToMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const minutesToTime = (minutes) => {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
};

export const generateTimeSlots = (startTime, endTime, duration, breakStart, breakEnd, bookedSlots = []) => {
  const slots = [];
  let current = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const breakStartMin = breakStart ? timeToMinutes(breakStart) : null;
  const breakEndMin = breakEnd ? timeToMinutes(breakEnd) : null;

  while (current + duration <= end) {
    const slotEnd = current + duration;
    const overlapsBreak =
      breakStartMin !== null &&
      breakEndMin !== null &&
      current < breakEndMin &&
      slotEnd > breakStartMin;

    if (!overlapsBreak) {
      const start = minutesToTime(current);
      const endSlot = minutesToTime(slotEnd);
      const isBooked = bookedSlots.some((b) => b.startTime === start);
      slots.push({ startTime: start, endTime: endSlot, available: !isBooked });
    }
    current += duration;
  }
  return slots;
};
