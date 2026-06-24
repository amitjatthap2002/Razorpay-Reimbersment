const { AppError } = require('../utils/errors');
const userRepository = require('../repositories/userRepository');

async function authMiddleware(req, _res, next) {
  try {
    const token = req.signedCookies?.authToken;
    if (!token) {
      throw new AppError('Authentication required', 401);
    }
    const user = await userRepository.getUserById(token);
    if (!user) {
      throw new AppError('Authentication required', 401);
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { authMiddleware };
