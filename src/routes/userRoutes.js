import { Router } from 'express';
import { celebrate } from 'celebrate';
import { users as ctrl } from '../controllers/index.js';
import { getUsersSchema, getUserByIdSchema } from '../validations/index.js';
import { authenticate } from '../middlewares/authenticate.js';
import { getCurrentUser } from '../controllers/userController.js';

const router = Router();

router.get('/', celebrate(getUsersSchema), ctrl.getUsers);
router.get('/:userId', celebrate(getUserByIdSchema), ctrl.getUserById);
router.get('/me', authenticate, getCurrentUser);

export default router;
