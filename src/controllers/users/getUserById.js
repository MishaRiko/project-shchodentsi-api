import createHttpError from 'http-errors';
import { findUserById, findUserArticles } from '../../services/index.js';

export const getUserById = async (req, res) => {
  const { userId } = req.params;
  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.perPage) || 6;

  const user = await findUserById(userId);
  if (!user) throw createHttpError(404, 'User not found');

  const { articles, total } = await findUserArticles(userId, page, perPage);

  res.status(200).json({
    user: {
      ...user.toJSON(),
      articlesAmount: total,
    },
    articles,
    total,
    page,
    perPage,
  });
};
