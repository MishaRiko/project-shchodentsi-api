import { findSavedArticles } from '../../services/index.js';
import { getCurrentUserId } from '../../utils/getCurrentUserId.js';

export const getSavedArticles = async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const perPage = Number(req.query.perPage ?? 10);

  const result = await findSavedArticles(getCurrentUserId(req), page, perPage);

  res.status(200).json(result);
};
