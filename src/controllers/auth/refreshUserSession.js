import mongoose from 'mongoose';
import createHttpError from 'http-errors';
import { Session } from '../../models/session.js';
import { User } from '../../models/user.js';
import { createSession, setSessionCookies } from '../../services/auth.js';

export const refreshUserSession = async (req, res, next) => {
  const { sessionId, refreshToken } = req.cookies;

  if (!sessionId || !refreshToken || typeof refreshToken !== 'string') {
    return next(createHttpError(401, 'Session not found'));
  }

  if (!mongoose.isObjectIdOrHexString(sessionId)) {
    return next(createHttpError(401, 'Invalid session id'));
  }

  const newSession = await Session.db.transaction(async (dbSession) => {
    const session = await Session.findOneAndDelete(
      {
        _id: sessionId,
        refreshToken,
      },
      { session: dbSession },
    );

    if (!session) {
      return null;
    }

    if (new Date() >= new Date(session.refreshTokenValidUntil)) {
      return null;
    }

    const user = await User.findById(session.userId).session(dbSession);

    if (!user) {
      return null;
    }

    return createSession(user._id, dbSession);
  });

  if (!newSession) {
    return next(createHttpError(401, 'Invalid or expired session'));
  }

  setSessionCookies(res, newSession);

  res.status(200).json({
    status: 200,
    message: 'Successfully refreshed a session!',
  });
};
