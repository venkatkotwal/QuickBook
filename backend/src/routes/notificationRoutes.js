import express from 'express';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification, clearOldNotifications } from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);
router.delete('/clear-old', clearOldNotifications);
router.delete('/:id', deleteNotification);

export default router;
