import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';

export const authMiddleware = (req, res, next) => {
  const { accessToken } = req.cookies;

  if (!accessToken) {
    return next(createHttpError(401, 'Not authorized'));
  }

  try {
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return next(createHttpError(401, 'Invalid token'));
  }
};
