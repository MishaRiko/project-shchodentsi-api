import { Router } from 'express';
import { celebrate } from 'celebrate';
import { users as ctrl } from '../controllers/index.js';
import { authMiddleware } from '../middlewares/index.js';
import {
  getUsersSchema,
  getUserByIdSchema,
  getMyArticlesSchema,
} from '../validations/index.js';

const usersRouter = Router();

usersRouter.get('/', celebrate(getUsersSchema), ctrl.getUsers);

// Приватні маршрути поточного користувача — мають бути перед '/:userId'
usersRouter.get(
  '/me/articles',
  authMiddleware,
  celebrate(getMyArticlesSchema),
  ctrl.getOwnArticles,
);
usersRouter.get(
  '/me/saved-articles',
  authMiddleware,
  celebrate(getMyArticlesSchema),
  ctrl.getSavedArticles,
);

usersRouter.get('/:userId', celebrate(getUserByIdSchema), ctrl.getUserById);

export default usersRouter;
