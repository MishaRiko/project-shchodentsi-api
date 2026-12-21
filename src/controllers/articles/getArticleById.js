import createHttpError from 'http-errors';
import { getArticleByIdService } from '../../services/articles.js';

export const getArticleById = async (req, res) => {
  const { articleId } = req.params;

  const article = await getArticleByIdService(articleId);
  if (!article) throw createHttpError(404, 'Article not found');

  res.status(200).json(article);
};