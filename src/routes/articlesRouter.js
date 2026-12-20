import { Router } from 'express';
import { celebrate } from 'celebrate';
import { articles as ctrl } from '../controllers/index.js';
import { getRecommendedArticlesSchema } from '../validations/getRecommendedArticlesSchema.js';

const articlesRouter = Router();

articlesRouter.get(
  '/recommended',
  celebrate(getRecommendedArticlesSchema),
  ctrl.getRecommendedArticles,
);

export default articlesRouter;
