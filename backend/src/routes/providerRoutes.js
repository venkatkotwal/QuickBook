import express from 'express';
import {
  getProviders,
  getProviderById,
  getProviderAvailability,
  updateProviderProfile,
  getMyProviderProfile,
  createProvider,
  adminUpdateProvider,
  deleteProvider,
  approveProvider,
  getAllProvidersAdmin,
} from '../controllers/providerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getProviders);
router.get('/admin/all', protect, authorize('admin'), getAllProvidersAdmin);
router.get('/me/profile', protect, authorize('provider'), getMyProviderProfile);
router.put('/me/profile', protect, authorize('provider'), updateProviderProfile);
router.get('/:id', getProviderById);
router.get('/:id/availability', getProviderAvailability);
router.post('/', protect, authorize('admin'), createProvider);
router.put('/:id', protect, authorize('admin'), adminUpdateProvider);
router.put('/:id/approve', protect, authorize('admin'), approveProvider);
router.delete('/:id', protect, authorize('admin'), deleteProvider);

export default router;
