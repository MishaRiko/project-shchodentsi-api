import { findOwnArticles } from '../../services/index.js';

export const getOwnArticles = async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const perPage = Number(req.query.perPage ?? 10);

  const result = await findOwnArticles(req.user.userId, page, perPage);

  res.status(200).json(result);
};
