import express from 'express';
import {
  getAdminDashboard,
  getAllUsers,
  updateUser,
  deleteUser,
  toggleUserStatus,
  getHolidays,
  createHoliday,
  deleteHoliday,
  getAuditLogs,
  getSettings,
  updateSettings,
  getReports,
  exportReportCSV,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/holidays', getHolidays);
router.post('/holidays', createHoliday);
router.delete('/holidays/:id', deleteHoliday);
router.get('/audit-logs', getAuditLogs);
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.get('/reports', getReports);
router.get('/reports/export', exportReportCSV);

export default router;
