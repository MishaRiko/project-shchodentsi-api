import {
  addSavedArticle as addSavedArticleService,
  removeSavedArticle as removeSavedArticleService,
} from '../../services/index.js';

export const addSavedArticle = async (req, res) => {
  const user = await addSavedArticleService({
    userId: req.user.userId,
    articleId: req.params.articleId,
  });

  res.status(200).json({
    message: 'Article saved',
    savedArticles: user.savedArticles,
  });
};

export const removeSavedArticle = async (req, res) => {
  const user = await removeSavedArticleService({
    userId: req.user.userId,
    articleId: req.params.articleId,
  });

  res.status(200).json({
    message: 'Article removed',
    savedArticles: user.savedArticles,
  });
};
