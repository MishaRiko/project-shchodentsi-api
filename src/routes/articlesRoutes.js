import { Router } from 'express';
import { celebrate } from 'celebrate';
import { articles as ctrl } from '../controllers/index.js';
import { getArticlesSchema, getArticleByIdSchema } from '../validations/articlesValidation.js';
import { getRecommendedArticlesSchema } from '../validations/getRecommendedArticlesSchema.js';

const articlesRouter = Router();

articlesRouter.get(
  '/recommended',
  celebrate(getRecommendedArticlesSchema),
  ctrl.getRecommendedArticles,
);

articlesRouter.get('/', celebrate(getArticlesSchema), ctrl.getArticles);

articlesRouter.get('/:articleId', celebrate(getArticleByIdSchema), ctrl.getArticleById);

export default articlesRouter;
