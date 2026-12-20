import createHttpError from 'http-errors';
import { findCurrentUser } from '../../services/index.js';

export const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const user = await findCurrentUser(userId);

    if (!user) {
      throw createHttpError(404, 'User not found');
    }

    res.status(200).json({
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};
