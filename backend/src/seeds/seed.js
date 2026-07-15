import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Appointment from '../models/Appointment.js';
import Notification from '../models/Notification.js';
import Review from '../models/Review.js';
import SystemSettings from '../models/SystemSettings.js';

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../../.env') });

const workingHours = [
  { day: 'monday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'tuesday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'wednesday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'thursday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'friday', isWorking: true, startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' },
  { day: 'saturday', isWorking: true, startTime: '10:00', endTime: '14:00' },
  { day: 'sunday', isWorking: false },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/appointment_scheduler');
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany(),
      Provider.deleteMany(),
      Appointment.deleteMany(),
      Notification.deleteMany(),
      Review.deleteMany(),
      SystemSettings.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@scheduler.com',
      phone: '9876543210',
      gender: 'male',
      address: 'Connaught Place, New Delhi',
      password: 'Admin@123',
      role: 'admin',
    });

    const users = await User.create([
      { name: 'John Doe', email: 'john@example.com', phone: '9876543211', gender: 'male', address: 'Mumbai, Maharashtra', password: 'User@123', role: 'user' },
      { name: 'Jane Smith', email: 'jane@example.com', phone: '9876543212', gender: 'female', address: 'New Delhi', password: 'User@123', role: 'user' },
    ]);

    const providerUsers = await User.create([
      { name: 'Dr. Anjali Deshmukh', email: 'sarah@example.com', phone: '9876543213', gender: 'female', address: 'Mumbai', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Rajesh Kumar', email: 'michael@example.com', phone: '9876543214', gender: 'male', address: 'New Delhi', password: 'Provider@123', role: 'provider' },
      { name: 'Prof. Sunita Rao', email: 'emily@example.com', phone: '9876543215', gender: 'female', address: 'Bengaluru', password: 'Provider@123', role: 'provider' },
      { name: 'Vikas Malhotra', email: 'james@example.com', phone: '9876543216', gender: 'male', address: 'Chennai', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Priya Sharma', email: 'priya.sharma@example.com', phone: '9876543217', gender: 'female', address: 'Hyderabad', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Rohan Kapoor', email: 'rohan.kapoor@example.com', phone: '9876543218', gender: 'male', address: 'Pune', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Ananya Iyer', email: 'ananya.iyer@example.com', phone: '9876543219', gender: 'female', address: 'Kolkata', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Imran Ahmed', email: 'imran.ahmed@example.com', phone: '9876543220', gender: 'male', address: 'Ahmedabad', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Neha Reddy', email: 'neha.reddy@example.com', phone: '9876543221', gender: 'female', address: 'Jaipur', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Arjun Nair', email: 'arjun.nair@example.com', phone: '9876543222', gender: 'male', address: 'Chandigarh', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Kavita Menon', email: 'kavita.menon@example.com', phone: '9876543223', gender: 'female', address: 'Lucknow', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Vikram Singh', email: 'vikram.singh@example.com', phone: '9876543224', gender: 'male', address: 'Kochi', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Meera Joshi', email: 'meera.joshi@example.com', phone: '9876543225', gender: 'female', address: 'Indore', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Karan Malhotra', email: 'karan.malhotra@example.com', phone: '9876543226', gender: 'male', address: 'Nagpur', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Divya Pillai', email: 'divya.pillai@example.com', phone: '9876543227', gender: 'female', address: 'Bhopal', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Aditya Rao', email: 'aditya.rao@example.com', phone: '9876543228', gender: 'male', address: 'Coimbatore', password: 'Provider@123', role: 'provider' },
      { name: 'Dr. Shreya Bose', email: 'shreya.bose@example.com', phone: '9876543229', gender: 'female', address: 'Surat', password: 'Provider@123', role: 'provider' },
    ]);

    const providers = await Provider.create([
      { user: providerUsers[0]._id, specialization: 'Cardiology', qualifications: 'MD, DM Cardiology', biography: 'Experienced cardiologist with 15 years of practice.', yearsOfExperience: 15, consultationFee: 800, location: 'Mumbai', category: 'doctor', workingHours, isApproved: true, averageRating: 4.8, totalReviews: 24 },
      { user: providerUsers[1]._id, specialization: 'Neurology', qualifications: 'MD, DM Neurology', biography: 'Specialist in neurological disorders.', yearsOfExperience: 12, consultationFee: 1200, location: 'New Delhi', category: 'doctor', workingHours, isApproved: true, averageRating: 4.6, totalReviews: 18 },
      { user: providerUsers[2]._id, specialization: 'Computer Science', qualifications: 'PhD', biography: 'University professor specializing in AI and ML.', yearsOfExperience: 10, consultationFee: 500, location: 'Bengaluru', category: 'faculty', workingHours, isApproved: true, averageRating: 4.9, totalReviews: 32 },
      { user: providerUsers[3]._id, specialization: 'Corporate Law', qualifications: 'LLB, LLM', biography: 'Corporate attorney with expertise in business law.', yearsOfExperience: 8, consultationFee: 2000, location: 'Chennai', category: 'lawyer', workingHours, isApproved: true, averageRating: 4.5, totalReviews: 15 },
      { user: providerUsers[4]._id, specialization: 'Pediatrics', qualifications: 'MBBS, MD Pediatrics', biography: 'Dedicated pediatrician caring for infants, children, and adolescents.', yearsOfExperience: 9, consultationFee: 500, location: 'Hyderabad', category: 'doctor', workingHours, isApproved: true, averageRating: 4.7, totalReviews: 41 },
      { user: providerUsers[5]._id, specialization: 'Orthopedics', qualifications: 'MBBS, MS Orthopedics', biography: 'Orthopedic surgeon specializing in joint and sports injuries.', yearsOfExperience: 14, consultationFee: 900, location: 'Pune', category: 'doctor', workingHours, isApproved: true, averageRating: 4.6, totalReviews: 27 },
      { user: providerUsers[6]._id, specialization: 'Dermatology', qualifications: 'MBBS, MD Dermatology', biography: 'Dermatologist focused on skin health and cosmetic dermatology.', yearsOfExperience: 11, consultationFee: 700, location: 'Kolkata', category: 'doctor', workingHours, isApproved: true, averageRating: 4.9, totalReviews: 53 },
      { user: providerUsers[7]._id, specialization: 'Gastroenterology', qualifications: 'MD, DM Gastroenterology', biography: 'Specialist in digestive system disorders and endoscopy.', yearsOfExperience: 13, consultationFee: 1000, location: 'Ahmedabad', category: 'doctor', workingHours, isApproved: true, averageRating: 4.5, totalReviews: 19 },
      { user: providerUsers[8]._id, specialization: 'Gynecology', qualifications: 'MBBS, MS Obstetrics & Gynecology', biography: "Women's health specialist offering comprehensive gynecological care.", yearsOfExperience: 10, consultationFee: 800, location: 'Jaipur', category: 'doctor', workingHours, isApproved: true, averageRating: 4.8, totalReviews: 36 },
      { user: providerUsers[9]._id, specialization: 'ENT (Otolaryngology)', qualifications: 'MBBS, MS ENT', biography: 'Ear, nose, and throat specialist with a focus on sinus disorders.', yearsOfExperience: 8, consultationFee: 600, location: 'Chandigarh', category: 'doctor', workingHours, isApproved: true, averageRating: 4.4, totalReviews: 22 },
      { user: providerUsers[10]._id, specialization: 'Ophthalmology', qualifications: 'MBBS, MS Ophthalmology', biography: 'Eye care specialist covering routine exams to advanced surgery.', yearsOfExperience: 16, consultationFee: 900, location: 'Lucknow', category: 'doctor', workingHours, isApproved: true, averageRating: 4.7, totalReviews: 29 },
      { user: providerUsers[11]._id, specialization: 'Psychiatry', qualifications: 'MBBS, MD Psychiatry', biography: 'Psychiatrist providing compassionate mental health care.', yearsOfExperience: 12, consultationFee: 1000, location: 'Kochi', category: 'doctor', workingHours, isApproved: true, averageRating: 4.9, totalReviews: 47 },
      { user: providerUsers[12]._id, specialization: 'Dentistry', qualifications: 'BDS, MDS', biography: 'General and cosmetic dentist offering full family dental care.', yearsOfExperience: 7, consultationFee: 500, location: 'Indore', category: 'doctor', workingHours, isApproved: true, averageRating: 4.6, totalReviews: 33 },
      { user: providerUsers[13]._id, specialization: 'General Physician', qualifications: 'MBBS, MD', biography: 'Primary care physician for general health and preventive care.', yearsOfExperience: 6, consultationFee: 400, location: 'Nagpur', category: 'doctor', workingHours, isApproved: true, averageRating: 4.5, totalReviews: 38 },
      { user: providerUsers[14]._id, specialization: 'Endocrinology', qualifications: 'MD, DM Endocrinology', biography: 'Specialist in diabetes, thyroid, and hormonal disorders.', yearsOfExperience: 10, consultationFee: 900, location: 'Bhopal', category: 'doctor', workingHours, isApproved: true, averageRating: 4.6, totalReviews: 21 },
      { user: providerUsers[15]._id, specialization: 'Urology', qualifications: 'MBBS, MCh Urology', biography: 'Urologist treating conditions of the urinary tract.', yearsOfExperience: 15, consultationFee: 1000, location: 'Coimbatore', category: 'doctor', workingHours, isApproved: true, averageRating: 4.5, totalReviews: 17 },
      { user: providerUsers[16]._id, specialization: 'Pulmonology', qualifications: 'MD, DM Pulmonology', biography: 'Lung and respiratory specialist treating asthma, COPD, and sleep disorders.', yearsOfExperience: 9, consultationFee: 700, location: 'Surat', category: 'doctor', workingHours, isApproved: true, averageRating: 4.7, totalReviews: 25 },
    ]);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const appointments = await Appointment.create([
      { bookingId: 'BK-DEMO001', user: users[0]._id, provider: providers[0]._id, date: tomorrow, startTime: '10:00', endTime: '10:30', reason: 'Chest pain consultation', status: 'approved', consultationFee: 800 },
      { bookingId: 'BK-DEMO002', user: users[1]._id, provider: providers[1]._id, date: tomorrow, startTime: '11:00', endTime: '11:30', reason: 'Headache evaluation', status: 'pending', consultationFee: 1200 },
      { bookingId: 'BK-DEMO003', user: users[0]._id, provider: providers[2]._id, date: new Date(Date.now() - 7 * 86400000), startTime: '14:00', endTime: '14:30', reason: 'Career guidance', status: 'completed', consultationFee: 500 },
    ]);

    await Notification.create([
      { user: users[0]._id, title: 'Booking Confirmed', message: 'Your appointment BK-DEMO001 has been confirmed.', type: 'booking', isRead: false, relatedId: appointments[0]._id },
      { user: users[0]._id, title: 'Appointment Completed', message: 'Your session with Prof. Sunita Rao is complete.', type: 'approval', isRead: true, relatedId: appointments[2]._id },
    ]);

    await SystemSettings.create({});

    console.log('\n=== Seed Data Created ===');
    console.log('Admin: admin@scheduler.com / Admin@123');
    console.log('User: john@example.com / User@123');
    console.log('Provider: sarah@example.com / Provider@123');
    console.log('=========================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
