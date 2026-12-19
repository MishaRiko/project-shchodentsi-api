import { Router } from 'express';
import { auth as ctrl } from '../controllers/index.js';
import { authMiddleware } from '../middlewares/index.js';


const authRouter = Router();


authRouter.post('/register', ctrl.registerUser)
authRouter.post('/login', ctrl.loginUser);
authRouter.post('/logout', authMiddleware, ctrl.logoutUser);


export default authRouter;
