import nodemailer from 'nodemailer';

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Email skipped] To: ${to}, Subject: ${subject}`);
    return;
  }
  await transporter.sendMail({
    from: `"QuickBook" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

export const sendBookingConfirmation = async (user, appointment, provider) => {
  await sendEmail({
    to: user.email,
    subject: `Appointment Confirmed - ${appointment.bookingId}`,
    html: `
      <h2>Appointment Confirmed</h2>
      <p>Hi ${user.name},</p>
      <p>Your appointment has been booked successfully.</p>
      <ul>
        <li><strong>Booking ID:</strong> ${appointment.bookingId}</li>
        <li><strong>Provider:</strong> ${provider.user?.name || 'Provider'}</li>
        <li><strong>Date:</strong> ${new Date(appointment.date).toDateString()}</li>
        <li><strong>Time:</strong> ${appointment.startTime} - ${appointment.endTime}</li>
        <li><strong>Status:</strong> ${appointment.status}</li>
      </ul>
    `,
  });
};

export const sendAppointmentReminder = async (user, appointment) => {
  await sendEmail({
    to: user.email,
    subject: `Appointment Reminder - ${appointment.bookingId}`,
    html: `
      <h2>Appointment Reminder</h2>
      <p>Hi ${user.name},</p>
      <p>This is a reminder for your upcoming appointment on ${new Date(appointment.date).toDateString()} at ${appointment.startTime}.</p>
    `,
  });
};

export const sendPasswordResetOTP = async (user, otp) => {
  await sendEmail({
    to: user.email,
    subject: 'Password Reset OTP',
    html: `<p>Your OTP for password reset is: <strong>${otp}</strong>. Valid for 10 minutes.</p>`,
  });
};
