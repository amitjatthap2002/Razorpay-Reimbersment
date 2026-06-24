const roleService = require('../services/roleService');

async function assignRole(req, res, next) {
  try {
    const result = await roleService.assignRole(req.body.userId, req.body.role);
    res.json({ status: 'success', data: { user: result } });
  } catch (error) {
    next(error);
  }
}

module.exports = { assignRole };
