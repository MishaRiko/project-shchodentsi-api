import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';
import { FIFTEEN_MINUTES, ONE_DAY } from '../constants/time.js';
import { Session } from '../models/session.js';
import { UserModel } from '../models/user.js';

export const createSession = async (userId, dbSession) => {
  const accessToken = jwt.sign(
    { userId: userId.toString() },
    process.env.JWT_SECRET,
    {
      expiresIn: FIFTEEN_MINUTES / 1000,
      jwtid: crypto.randomUUID(),
    },
  );

  const refreshToken = crypto.randomUUID();

  const sessionData = {
    userId,
    accessToken,
    refreshToken,
    accessTokenValidUntil: new Date(Date.now() + FIFTEEN_MINUTES),
    refreshTokenValidUntil: new Date(Date.now() + ONE_DAY),
  };

  if (dbSession) {
    const [session] = await Session.create([sessionData], { session: dbSession });
    return session;
  }

  return Session.create(sessionData);
};

export const setSessionCookies = (res, session) => {
  res.cookie('accessToken', session.accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: FIFTEEN_MINUTES,
  });

  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: ONE_DAY,
  });

  res.cookie('sessionId', session._id.toString(), {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: ONE_DAY,
  });
};

export const registerUser = async ({ name, email, password }) => {
  await UserModel.init();

  if (await UserModel.exists({ email })) {
    throw createHttpError(409, 'Email in use');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    return await UserModel.db.transaction(async (dbSession) => {
      const [user] = await UserModel.create(
        [{ name, email, password: hashedPassword }],
        { session: dbSession },
      );

      const session = await createSession(user._id, dbSession);
      return { user, session };
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email === 1) {
      throw createHttpError(409, 'Email in use');
    }

    throw error;
  }
};
