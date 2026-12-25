
import { registerUser } from './auth/registerUser.js';
import { loginUser } from './auth/loginUser.js';
import { logoutUser } from './auth/logoutUser.js';
import { refreshUserSession } from './auth/refreshUserSession.js';

import { getCategories } from './categories/getCategories.js';

import { getUsers } from './users/getUsers.js';
import { getUserById } from './users/getUserById.js';
import { getCurrentUser } from './users/getCurrentUser.js';
import { addSavedArticle, removeSavedArticle } from './users/savedArticles.js';
import { getOwnArticles } from './users/getOwnArticles.js';
import { getSavedArticles } from './users/getSavedArticles.js';

import { getArticles } from './articles/getArticles.js';
import { getRecommendedArticles } from './articles/getRecommendedArticles.js';
import { createArticle } from './articles/createArticle.js';
import { getArticleById } from './articles/getArticleById.js';

export const auth = {
  registerUser,
  loginUser,
  logoutUser,
  refreshUserSession,
};

export const categories = { getCategories };

export const users = {
  getUsers,
  getUserById,
  getCurrentUser,
  addSavedArticle,
  removeSavedArticle,
  getOwnArticles,
  getSavedArticles,
};

export const articles = {
  getArticles,
  getRecommendedArticles,
  createArticle,
  getArticleById,
};
