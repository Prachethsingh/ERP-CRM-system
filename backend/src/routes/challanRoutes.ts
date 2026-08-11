import { Router } from 'express';
import {
  listChallans,
  getChallan,
  createChallan,
  confirmChallan,
  cancelChallan,
} from '../controllers/challanController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', listChallans);
router.get('/:id', getChallan);

router.post('/', authorize('ADMIN', 'SALES'), createChallan);
router.post('/:id/confirm', authorize('ADMIN', 'WAREHOUSE'), confirmChallan);
router.post('/:id/cancel', authorize('ADMIN', 'SALES', 'WAREHOUSE'), cancelChallan);

export default router;
