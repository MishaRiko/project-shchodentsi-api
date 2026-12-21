import { createArticleService } from '../../services/articles.js';

export const createArticle = async (req, res) => {
  const { title, article, category } = req.body;
  const ownerId = req.user.userId;
  const img = req.file?.path;

  const newArticle = await createArticleService({ title, article, category, img, ownerId });

  res.status(201).json({ id: newArticle._id });
};
