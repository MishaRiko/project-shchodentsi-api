import { UserModel } from '../models/user.js';
import { articleModel } from '../models/article.js';
import { calculatePaginationData } from '../utils/calculatePaginationData.js';

// Лише публічні поля: без пошти, пароля та інших приватних даних
const PUBLIC_FIELDS = 'name avatar articlesAmount';

export const findUsers = async (page, perPage) => {
  const [users, total] = await Promise.all([
    UserModel.find()
      .select(PUBLIC_FIELDS)
      .sort({ _id: 1 })
      .skip((page - 1) * perPage)
      .limit(perPage),
    UserModel.countDocuments(),
  ]);

  return { users, total };
};

export const findUserById = (userId) =>
  UserModel.findById(userId).select(PUBLIC_FIELDS);

export const findUserArticles = async (userId, page, perPage) => {
  const filter = { ownerId: userId };

  const [articles, total] = await Promise.all([
    articleModel
      .find(filter)
      .select('-article')
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage),
    articleModel.countDocuments(filter),
  ]);

  return { articles, total };
};

const findArticlesPage = async (filter, page, perPage) => {
  const [articles, totalItems] = await Promise.all([
    articleModel
      .find(filter)
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .lean(),
    articleModel.countDocuments(filter),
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
  const user = await UserModel.findById(userId).select('savedArticles').lean();

  const savedIds = user?.savedArticles ?? [];

  return findArticlesPage({ _id: { $in: savedIds } }, page, perPage);
};
