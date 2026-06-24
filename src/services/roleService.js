const { AppError } = require('../utils/errors');
const userRepository = require('../repositories/userRepository');

const VALID_ROLES = ['EMP', 'RM', 'APE', 'CFO'];

async function assignRole(userId, role) {
  if (!userId || !role) {
    throw new AppError('Missing required fields', 400);
  }
  if (typeof userId !== 'string' || typeof role !== 'string') {
    throw new AppError('Invalid field types', 400);
  }
  if (!VALID_ROLES.includes(role)) {
    throw new AppError('Invalid role', 400);
  }
  const user = await userRepository.getUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return userRepository.updateUserRole(userId, role);
}

module.exports = { assignRole };
