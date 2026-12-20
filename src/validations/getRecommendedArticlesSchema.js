import { Joi, Segments } from 'celebrate';

export const getRecommendedArticlesSchema = {
  [Segments.QUERY]: Joi.object({
    category: Joi.string().hex().length(24).required(),
    page: Joi.number().integer().min(1).default(1),
    perPage: Joi.number().integer().min(1).max(100).default(3),
  }),
};
