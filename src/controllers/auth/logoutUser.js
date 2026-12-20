export const logoutUser = (req, res) => {
  const cookieOptions = { httpOnly: true, secure: true, sameSite: 'none' };
  res.clearCookie('accessToken', cookieOptions);
  res.clearCookie('refreshToken', cookieOptions);
  res.clearCookie('sessionId', cookieOptions);
  res.status(204).end();
};
