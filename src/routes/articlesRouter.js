import { Router } from 'express';
import { celebrate } from 'celebrate';

import { articles as ctrl } from '../controllers/index.js';
import { getArticlesSchema } from '../validations/articlesValidation.js';

const articlesRouter = Router();

articlesRouter.get('/', celebrate(getArticlesSchema), ctrl.getArticles);

export default articlesRouter;
