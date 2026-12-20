import { getRecommendedArticlesService } from '../../services/getRecommendedArticles.js';

export const getRecommendedArticles = async (req, res) => {
  const { category, page = 1, perPage = 3 } = req.query;
  const result = await getRecommendedArticlesService({
    category,
    page: Number(page),
    perPage: Number(perPage),
  });

  res.status(200).json({
    message: 'Recommended articles fetched successfully',
    ...result,
  });
};
