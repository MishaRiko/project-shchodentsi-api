import jwt from 'jsonwebtoken';
import { FIFTEEN_MINUTES, THIRTY_DAYS } from '../constants/index.js';

export const setupSessionCookies = (res, userId) => {
  const accessToken = jwt.sign({ _id: userId }, process.env.JWT_SECRET, {
    expiresIn: '15m',
  });

  const refreshToken = jwt.sign({ _id: userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

  const isProd = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  };

  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: FIFTEEN_MINUTES,
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: THIRTY_DAYS,
  });

  return { accessToken, refreshToken };
};
