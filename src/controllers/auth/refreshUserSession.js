import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';
import { UserModel } from '../../models/user.js';
import { setupSessionCookies } from '../../utils/index.js';

export const refreshUserSession = async (req, res, next) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    return next(createHttpError(401, 'Refresh token not found'));
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_SECRET);

    const user = await UserModel.findById(payload._id || payload.id);

    if (!user) {
      return next(createHttpError(401, 'User not found'));
    }

    setupSessionCookies(res, user._id);

    res.status(200).json({
      status: 200,
      message: 'Successfully refreshed a session!',
    });
  } catch (err) {
    return next(createHttpError(401, 'Invalid or expired refresh token'));
  }
};
