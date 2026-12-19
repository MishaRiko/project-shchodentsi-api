import { Router } from 'express';
import { auth as ctrl } from '../controllers/index.js';
import { authenticate } from '../middlewares/index.js';

const router = Router();

router.post('/register', ctrl.registerUser);
router.post('/login', ctrl.loginUser);
router.post('/logout', authenticate, ctrl.logoutUser);

export default router;
