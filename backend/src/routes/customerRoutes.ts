import { Router } from 'express';
import {
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addFollowUp,
} from '../controllers/customerController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Admin, Sales, and Accounts can view customers; Warehouse has no need for CRM data
router.get('/', authorize('ADMIN', 'SALES', 'ACCOUNTS'), listCustomers);
router.get('/:id', authorize('ADMIN', 'SALES', 'ACCOUNTS'), getCustomer);

router.post('/', authorize('ADMIN', 'SALES'), createCustomer);
router.put('/:id', authorize('ADMIN', 'SALES'), updateCustomer);
router.delete('/:id', authorize('ADMIN'), deleteCustomer);

router.post('/:id/followup', authorize('ADMIN', 'SALES'), addFollowUp);

export default router;
