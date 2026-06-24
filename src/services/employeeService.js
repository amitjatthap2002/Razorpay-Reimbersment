const { AppError } = require('../utils/errors');
const userRepository = require('../repositories/userRepository');
const assignmentRepository = require('../repositories/assignmentRepository');

async function listEmployeesForViewer(viewer) {
  if (viewer.role === 'CFO') {
    const users = await userRepository.listUsers();
    return users.filter((u) => u.role !== 'CFO' || u.id === viewer.id);
  }
  if (viewer.role === 'APE') {
    return (await userRepository.listUsers()).filter((u) => u.role === 'EMP' || u.role === 'RM');
  }
  if (viewer.role === 'RM') {
    const subordinates = await assignmentRepository.listSubordinates(viewer.id);
    const users = await userRepository.listUsers();
    return users.filter((u) => subordinates.includes(u.id));
  }
  throw new AppError('Forbidden', 403);
}

async function assignEmployeeToManager(employeeId, managerId) {
  if (!employeeId || !managerId) {
    throw new AppError('Missing required fields', 400);
  }
  const employee = await userRepository.getUserById(employeeId);
  const manager = await userRepository.getUserById(managerId);
  if (!employee || !manager) {
    throw new AppError('User not found', 404);
  }
  if (employee.role !== 'EMP') {
    throw new AppError('Employee must be an EMP', 400);
  }
  if (manager.role !== 'RM') {
    throw new AppError('Manager must be an RM', 400);
  }
  return assignmentRepository.createOrUpdateAssignment(employeeId, managerId);
}

async function removeEmployeeAssignment(employeeId, managerId) {
  if (!employeeId || !managerId) {
    throw new AppError('Missing required fields', 400);
  }
  return assignmentRepository.deleteAssignment(employeeId, managerId);
}

module.exports = { listEmployeesForViewer, assignEmployeeToManager, removeEmployeeAssignment };
