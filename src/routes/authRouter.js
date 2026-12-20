import { Router } from 'express';
import { celebrate } from 'celebrate';
import { auth as ctrl } from '../controllers/index.js';
import { authMiddleware } from '../middlewares/index.js';
import {
  loginUserSchema,
  registerUserSchema,
} from '../validations/authValidation.js';

const authRouter = Router();

authRouter.post('/register', celebrate(registerUserSchema), ctrl.registerUser);
authRouter.post('/login', celebrate(loginUserSchema), ctrl.loginUser);
authRouter.post('/logout', authMiddleware, ctrl.logoutUser);

export default authRouter;
