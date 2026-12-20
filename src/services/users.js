import { User } from '../models/user.js';
import { Article } from '../models/article.js';

const PUBLIC_FIELDS = 'name avatar articlesAmount';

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
