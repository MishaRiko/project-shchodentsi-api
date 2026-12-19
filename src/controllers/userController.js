import createHttpError from 'http-errors';
import { User } from '../models/user.js';

export const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      throw createHttpError(404, 'User not found');
    }

    res.status(200).json({
      status: 200,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};
