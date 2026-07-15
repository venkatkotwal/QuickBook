import express from 'express';
import {
  bookAppointment,
  getMyAppointments,
  getProviderAppointments,
  updateAppointmentStatus,
  cancelAppointment,
  rescheduleAppointment,
  getAllAppointmentsAdmin,
  getAppointmentById,
  getUserDashboardStats,
  getProviderDashboardStats,
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('user', 'admin'), bookAppointment);
router.get('/my', authorize('user'), getMyAppointments);
router.get('/provider', authorize('provider'), getProviderAppointments);
router.get('/dashboard/user', authorize('user'), getUserDashboardStats);
router.get('/dashboard/provider', authorize('provider'), getProviderDashboardStats);
router.get('/admin/all', authorize('admin'), getAllAppointmentsAdmin);
router.get('/:id', getAppointmentById);
router.put('/:id/status', authorize('provider', 'admin'), updateAppointmentStatus);
router.put('/:id/cancel', authorize('user', 'provider', 'admin'), cancelAppointment);
router.put('/:id/reschedule', authorize('user', 'admin'), rescheduleAppointment);

export default router;
