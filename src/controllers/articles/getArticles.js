import { getArticlesService } from '../../services/articles.js';

export const getArticles = async (req, res) => {
  const { page, perPage, category, type } = req.query;

  const result = await getArticlesService({
    page: Number(page ?? 1),
    perPage: Number(perPage ?? 10),
    category,
    type,
  });

  res.status(200).json(result);
};
