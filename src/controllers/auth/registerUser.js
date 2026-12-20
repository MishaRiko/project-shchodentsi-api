import {
  registerUser as registerUserService,
  setSessionCookies,
} from '../../services/auth.js';

export const registerUser = async (req, res) => {
  const { user, session } = await registerUserService(req.body);
  setSessionCookies(res, session);
  res.status(201).json(user);
};
