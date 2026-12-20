import { Router } from 'express';
import { celebrate } from 'celebrate';
import { auth as ctrl } from '../controllers/index.js';
import { authMiddleware } from '../middlewares/index.js';
import {
  loginUserSchema,
  registerUserSchema,
} from '../validations/authValidation.js';

const router = Router();

router.post('/register', celebrate(registerUserSchema), ctrl.registerUser);
router.post('/login', celebrate(loginUserSchema), ctrl.loginUser);
router.post('/logout', authMiddleware, ctrl.logoutUser);

export default router;
