export const logoutUser = (req, res) => {

  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.status(204).end();

};
//  res.json('Logout OK');
