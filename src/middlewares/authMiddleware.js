import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';
import { UserModel } from '../models/user.js';

export const authMiddleware = async (req, res, next) => {
  const { accessToken } = req.cookies;

  if (!accessToken) {
    return next(createHttpError(401, 'Not authorized'));
  }

  try {
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET);

    const user = await UserModel.findById(payload._id || payload.id);

    if (!user) {
      return next(createHttpError(401, 'User not found'));
    }

    req.user = user;
    next();
  } catch (err) {
    return next(createHttpError(401, 'Invalid or expired token'));
  }
};
