import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';
import { User } from '../models/user.js';
import { Session } from '../models/session.js';

export const authenticate = async (req, res, next) => {
  const { accessToken, sessionId } = req.cookies;

  if (!accessToken) {
    return next(createHttpError(401, 'Not authorized'));
  }

  try {
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET);

    if (sessionId) {
      const session = await Session.findById(sessionId);
      if (!session) {
        return next(createHttpError(401, 'Session not found'));
      }
    }

    const user = await User.findById(payload.userId);

    if (!user) {
      return next(createHttpError(401, 'User not found'));
    }

    req.user = user;
    next();
  } catch (err) {
    return next(createHttpError(401, 'Invalid or expired token'));
  }
};
