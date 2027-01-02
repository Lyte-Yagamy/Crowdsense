import { Router } from 'express';
import { register, login, me, refresh, logout } from '../controllers/authController.js';
import { requireAuth } from '../middleware/requireauth.js';
import { rateLimit } from 'express-rate-limit';

const loginLimiter = rateLimit ({
    windowMs: 15*60*1000,
    limit: 10, // 10 failed attempts per IP
    skipSuccessfulRequests: true,
});

const router = Router();
router.post('/register', register);
router.post('/login', loginLimiter, login);
router.get('/me', requireAuth, me);
router.post('/logout', logout);
router.post('/refresh', refresh);

export default router;

