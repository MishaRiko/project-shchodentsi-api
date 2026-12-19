import { Router } from 'express';
import { celebrate } from 'celebrate';
import { users as ctrl } from '../controllers/index.js';
import { getUsersSchema, getUserByIdSchema } from '../validations/index.js';

const usersRouter = Router();

usersRouter.get('/', celebrate(getUsersSchema), ctrl.getUsers);
usersRouter.get('/:userId', celebrate(getUserByIdSchema), ctrl.getUserById);

export default usersRouter;
