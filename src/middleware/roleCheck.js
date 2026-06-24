const { AppError } = require('../utils/errors');

function roleCheck(allowedRoles) {
  return (req, _res, next) => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }
      if (!allowedRoles.includes(req.user.role)) {
        throw new AppError('Forbidden', 403);
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = { roleCheck };
