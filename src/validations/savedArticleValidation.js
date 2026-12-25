import { Joi, Segments } from 'celebrate';

export const savedArticleParamsSchema = {
  [Segments.PARAMS]: Joi.object({
    articleId: Joi.string().trim().hex().length(24).required(),
  }),
};
