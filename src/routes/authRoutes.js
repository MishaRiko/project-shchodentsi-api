import { Router } from 'express';
import { celebrate } from 'celebrate';
import { auth as ctrl } from '../controllers/index.js';
import { authenticate } from '../middlewares/index.js';
import {
  loginUserSchema,
  registerUserSchema,
} from '../validations/authValidation.js';

const router = Router();

router.post('/register', celebrate(registerUserSchema), ctrl.registerUser);
router.post('/login', celebrate(loginUserSchema), ctrl.loginUser);
router.post('/logout', authenticate, ctrl.logoutUser);
router.post('/refresh', ctrl.refreshUserSession);

export default router;
