import { Router } from 'express';
import { celebrate } from 'celebrate';
import { users as ctrl } from '../controllers/index.js';
import {
  getUsersSchema,
  getUserByIdSchema,
  getMyArticlesSchema,
} from '../validations/index.js';
import { authenticate } from '../middlewares/authenticate.js';

const router = Router();

router.get('/', celebrate(getUsersSchema), ctrl.getUsers);
router.get('/me', authenticate, ctrl.getCurrentUser);
router.get(
  '/me/articles',
  authenticate,
  celebrate(getMyArticlesSchema),
  ctrl.getOwnArticles,
);
router.get(
  '/me/saved-articles',
  authenticate,
  celebrate(getMyArticlesSchema),
  ctrl.getSavedArticles,
);
router.get('/:userId', celebrate(getUserByIdSchema), ctrl.getUserById);

export default router;
