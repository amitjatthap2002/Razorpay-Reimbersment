const authService = require('../services/authService');

async function register(req, res, next) {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({ status: 'success', data: { userId: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await authService.loginUser(req.body);
    res.cookie('authToken', user.id, { httpOnly: true, signed: true, sameSite: 'lax' });
    res.json({ status: 'success', data: { userId: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
}

function logout(_req, res) {
  res.clearCookie('authToken');
  res.json({ status: 'success', data: { message: 'Logged out' } });
}

module.exports = { register, login, logout };
