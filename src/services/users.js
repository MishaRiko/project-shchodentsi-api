import { User } from '../models/user.js';
import { Article } from '../models/article.js';
import { calculatePaginationData } from '../utils/calculatePaginationData.js';

const PUBLIC_FIELDS = 'name avatar avatarUrl articlesAmount';

export const findUsers = async (page, perPage) => {
  const [users, total] = await Promise.all([
    User.find()
      .select(PUBLIC_FIELDS)
      .sort({ _id: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage),
    User.countDocuments(),
  ]);

  return { users, total };
};

export const findUserById = (userId) =>
  User.findById(userId).select(PUBLIC_FIELDS);

export const findUserArticles = async (userId, page, perPage) => {
  const filter = { ownerId: userId };

  const [articles, total] = await Promise.all([
    Article.find(filter)
      .select('-article')
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage),
    Article.countDocuments(filter),
  ]);

  return { articles, total };
};

export const findCurrentUser = (userId) =>
  User.findById(userId).select('-password');

const findArticlesPage = async (filter, page, perPage) => {
  const [articles, totalItems] = await Promise.all([
    Article.find(filter)
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .lean(),
    Article.countDocuments(filter),
  ]);

  return {
    data: articles,
    ...calculatePaginationData(totalItems, perPage, page),
  };
};

// Власні статті поточного користувача
export const findOwnArticles = (userId, page, perPage) =>
  findArticlesPage({ ownerId: userId }, page, perPage);

// Збережені статті поточного користувача
export const findSavedArticles = async (userId, page, perPage) => {
  const user = await User.findById(userId).select('savedArticles').lean();

  const savedIds = user?.savedArticles ?? [];

  return findArticlesPage({ _id: { $in: savedIds } }, page, perPage);
};
