const employeeService = require('../services/employeeService');

async function listEmployees(req, res, next) {
  try {
    const users = await employeeService.listEmployeesForViewer(req.user);
    res.json({ status: 'success', data: { users: users.map((u) => ({ userId: u.id, name: u.name, email: u.email, role: u.role })) } });
  } catch (error) {
    next(error);
  }
}

async function assignEmployee(req, res, next) {
  try {
    const employeeId = req.body.userId || req.body.employeeId;
    const managerId = req.body.managerId || req.body.rmUserId || req.body.managerUserId;
    const assignment = await employeeService.assignEmployeeToManager(employeeId, managerId);
    res.json({ status: 'success', data: { assignment } });
  } catch (error) {
    next(error);
  }
}

async function deleteAssignment(req, res, next) {
  try {
    const employeeId = req.body.userId || req.body.employeeId;
    const managerId = req.body.managerId || req.body.rmUserId || req.body.managerUserId;
    const removed = await employeeService.removeEmployeeAssignment(employeeId, managerId);
    res.json({ status: 'success', data: { removed } });
  } catch (error) {
    next(error);
  }
}

module.exports = { listEmployees, assignEmployee, deleteAssignment };
