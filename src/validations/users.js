import { Joi, Segments } from 'celebrate';

const paginationQuery = {
  page: Joi.number().integer().min(1),
  perPage: Joi.number().integer().min(1).max(50),
};

export const getUsersSchema = {
  [Segments.QUERY]: paginationQuery,
};

export const getUserByIdSchema = {
  [Segments.PARAMS]: {
    userId: Joi.string().hex().length(24).required(),
  },
  [Segments.QUERY]: paginationQuery,
};

export const getMyArticlesSchema = {
  [Segments.QUERY]: paginationQuery,
};
