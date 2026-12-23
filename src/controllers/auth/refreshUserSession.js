import mongoose from 'mongoose';
import createHttpError from 'http-errors';
import { Session } from '../../models/session.js';
import { User } from '../../models/user.js';
import { createSession, setSessionCookies } from '../../services/auth.js';

export const refreshUserSession = async (req, res, next) => {
  const { sessionId, refreshToken } = req.cookies;

  if (!sessionId || !refreshToken) {
    return next(createHttpError(401, 'Session not found'));
  }

  if (!mongoose.isValidObjectId(sessionId)) {
    return next(createHttpError(401, 'Invalid session id'));
  }

  const session = await Session.findOne({
    _id: sessionId,
    refreshToken,
  });

  if (!session) {
    return next(createHttpError(401, 'Session not found'));
  }

  const isSessionTokenExpired =
    new Date() > new Date(session.refreshTokenValidUntil);

  if (isSessionTokenExpired) {
    await Session.deleteOne({ _id: session._id });
    return next(createHttpError(401, 'Session token expired'));
  }

  const user = await User.findById(session.userId);

  if (!user) {
    await Session.deleteOne({ _id: session._id });
    return next(createHttpError(401, 'User not found'));
  }

  await Session.deleteOne({ _id: session._id });

  const newSession = await createSession(user._id);

  setSessionCookies(res, newSession);

  res.status(200).json({
    status: 200,
    message: 'Successfully refreshed a session!',
  });
};
