import { Joi, Segments } from 'celebrate';

export const createArticleSchema = {
  [Segments.BODY]: Joi.object({
    title: Joi.string().trim().min(2).max(40).required(),
    article: Joi.string().trim().min(12).max(3000).required(),
    category: Joi.string().hex().length(24).required(),
  }),
};

export const getArticlesSchema = {
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).max(1000000).default(1),
    perPage: Joi.number().integer().min(1).max(100).default(10),
    category: Joi.string().hex().length(24).optional(),
    type: Joi.string().valid('all', 'popular').default('all'),
  }),
};

export const getArticleByIdSchema = {
  [Segments.PARAMS]: Joi.object({
    articleId: Joi.string().hex().length(24).required(),
  }),
};