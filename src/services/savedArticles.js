import createHttpError from 'http-errors';
import { Types } from 'mongoose';
import { Article } from '../models/article.js';
import { User } from '../models/user.js';

const isValidObjectId = (value) =>
  typeof value === 'string' &&
  /^[0-9a-fA-F]{24}$/.test(value) &&
  Types.ObjectId.isValid(value);

export const addSavedArticle = async ({ userId, articleId }) => {
  if (!isValidObjectId(articleId)) {
    throw createHttpError(400, 'Invalid article ID');
  }

  if (!await Article.exists({ _id: articleId })) {
    throw createHttpError(404, 'Article not found');
  }

  const user = await User.findOneAndUpdate(
    { _id: userId },
    { $addToSet: { savedArticles: articleId } },
    { new: true, runValidators: true, projection: { savedArticles: 1 } },
  );

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  return user;
};

export const removeSavedArticle = async ({ userId, articleId }) => {
  if (!isValidObjectId(articleId)) {
    throw createHttpError(400, 'Invalid article ID');
  }

  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, savedArticles: articleId },
    { $pull: { savedArticles: articleId } },
    { new: true, runValidators: true, projection: { savedArticles: 1 } },
  );

  if (!updatedUser) {
    throw createHttpError(404, 'Article is not saved');
  }

  return updatedUser;
};
