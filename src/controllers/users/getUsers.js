import { findUsers } from '../../services/index.js';

export const getUsers = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.perPage) || 12;

  const { users, total } = await findUsers(page, perPage);

  res.json({ users, total, page, perPage });
};
