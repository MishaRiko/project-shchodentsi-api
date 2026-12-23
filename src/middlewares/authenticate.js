import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import createHttpError from 'http-errors';
import { User } from '../models/user.js';
import { Session } from '../models/session.js';

export const authenticate = async (req, res, next) => {
  const { accessToken, sessionId } = req.cookies;

  if (!accessToken || !sessionId) {
    return next(createHttpError(401, 'Not authorized'));
  }

  if (!mongoose.isValidObjectId(sessionId)) {
    return next(createHttpError(401, 'Invalid session id'));
  }

  let payload;
  try {
    payload = jwt.verify(accessToken, process.env.JWT_SECRET);
  } catch (err) {
    return next(createHttpError(401, 'Invalid or expired token'));
  }

  const session = await Session.findOne({
    _id: sessionId,
    userId: payload.userId,
    accessToken,
  });

  if (!session) {
    return next(createHttpError(401, 'Session not found'));
  }

  const user = await User.findById(payload.userId).select('-password');

  if (!user) {
    return next(createHttpError(401, 'User not found'));
  }

  req.user = { userId: user._id };

  next();
};
