import { Router } from 'express';
import { login, me, register } from '../controllers/authController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, me);
router.post('/register', authenticate, authorize('ADMIN'), register);

export default router;
