import mongoose from 'mongoose';
import { Session } from '../../models/session.js';

export const logoutUser = async (req, res) => {
  const { sessionId } = req.cookies;

  if (sessionId && mongoose.isValidObjectId(sessionId)) {
    await Session.findByIdAndDelete(sessionId);
  }

  const cookieOptions = { httpOnly: true, secure: true, sameSite: 'none' };
  res.clearCookie('accessToken', cookieOptions);
  res.clearCookie('refreshToken', cookieOptions);
  res.clearCookie('sessionId', cookieOptions);
  res.status(204).end();
};
