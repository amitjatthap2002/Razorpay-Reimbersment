const bcrypt = require('bcryptjs');
const { AppError } = require('../utils/errors');
const userRepository = require('../repositories/userRepository');

async function registerUser({ name, email, password }) {
  if (!name || !email || !password) {
    throw new AppError('Missing required fields', 400);
  }
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Invalid field types', 400);
  }
  if (!email.endsWith('@org.com')) {
    throw new AppError('Only @org.com emails are allowed', 400);
  }
  const existing = await userRepository.getUserByEmail(email);
  if (existing) {
    throw new AppError('Duplicate email', 409);
  }
  return userRepository.createUser({ name, email, password, role: 'EMP' });
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new AppError('Missing required fields', 400);
  }
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Invalid field types', 400);
  }
  if (!email.endsWith('@org.com')) {
    throw new AppError('Only @org.com emails are allowed', 400);
  }
  const user = await userRepository.getUserByEmail(email);
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new AppError('Invalid credentials', 401);
  }
  return user;
}

module.exports = { registerUser, loginUser };
