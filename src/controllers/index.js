import { registerUser } from './auth/registerUser.js';
import { loginUser } from './auth/loginUser.js';
import { getCategories } from './categories/getCategories.js';
import { logoutUser } from './auth/logoutUser.js';
import { getRecommendedArticles } from './articles/getRecommendedArticles.js';

export const auth = { registerUser, loginUser, logoutUser };
export const categories = { getCategories };
export const articles = { getRecommendedArticles };
