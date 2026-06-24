const { getMode, getPool, getStore, makeId } = require('../config/database');
const { AppError } = require('../utils/errors');

async function getAssignmentByEmployee(employeeId) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM employee_assignments WHERE employee_id = $1', [employeeId]);
    return result.rows[0] || null;
  }
  const store = getStore();
  return store.assignments.find((entry) => entry.employee_id === employeeId) || null;
}

async function createOrUpdateAssignment(employeeId, managerId) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const existing = await pool.query('SELECT * FROM employee_assignments WHERE employee_id = $1', [employeeId]);
    if (existing.rowCount) {
      const updated = await pool.query('UPDATE employee_assignments SET manager_id = $1 WHERE employee_id = $2 RETURNING *', [managerId, employeeId]);
      return updated.rows[0];
    }
    const id = makeId();
    const inserted = await pool.query('INSERT INTO employee_assignments(id, employee_id, manager_id) VALUES($1, $2, $3) RETURNING *', [id, employeeId, managerId]);
    return inserted.rows[0];
  }
  const store = getStore();
  const existing = store.assignments.find((entry) => entry.employee_id === employeeId);
  if (existing) {
    existing.manager_id = managerId;
    return existing;
  }
  const created = { id: makeId(), employee_id: employeeId, manager_id: managerId };
  store.assignments.push(created);
  return created;
}

async function deleteAssignment(employeeId, managerId) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('DELETE FROM employee_assignments WHERE employee_id = $1 AND manager_id = $2 RETURNING *', [employeeId, managerId]);
    return result.rowCount > 0;
  }
  const store = getStore();
  const index = store.assignments.findIndex((entry) => entry.employee_id === employeeId && entry.manager_id === managerId);
  if (index === -1) {
    return false;
  }
  store.assignments.splice(index, 1);
  return true;
}

async function listSubordinates(managerId) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT employee_id FROM employee_assignments WHERE manager_id = $1', [managerId]);
    return result.rows.map((row) => row.employee_id);
  }
  const store = getStore();
  return store.assignments.filter((entry) => entry.manager_id === managerId).map((entry) => entry.employee_id);
}

module.exports = {
  getAssignmentByEmployee,
  createOrUpdateAssignment,
  deleteAssignment,
  listSubordinates,
};
