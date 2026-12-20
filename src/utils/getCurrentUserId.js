import createHttpError from 'http-errors';

// authMiddleware кладе в req.user або payload токена ({ userId } / { _id } / { id }),
// або повний документ користувача — підтримуємо обидва варіанти
export const getCurrentUserId = (req) => {
  const user = req.user;
  const id = user?._id ?? user?.userId ?? user?.id;

  if (!id) throw createHttpError(401, 'Not authorized');

  return id.toString();
};
