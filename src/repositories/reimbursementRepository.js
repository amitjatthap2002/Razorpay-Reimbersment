const { getMode, getPool, getStore, makeId } = require('../config/database');

async function createReimbursement({ employeeId, title, description, amount }) {
  const id = makeId();
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO reimbursements(id, employee_id, title, description, amount, status, rm_approved, ape_approved, created_at, updated_at)
       VALUES($1, $2, $3, $4, $5, 'PENDING', false, false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING *`,
      [id, employeeId, title, description, amount]
    );
    return result.rows[0];
  }
  const entry = {
    id,
    employee_id: employeeId,
    rm_approver_id: null,
    ape_approver_id: null,
    title,
    description,
    amount,
    status: 'PENDING',
    rm_approved: false,
    ape_approved: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  getStore().reimbursements.push(entry);
  return entry;
}

async function listReimbursementsForEmployee(employeeId) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM reimbursements WHERE employee_id = $1 ORDER BY created_at DESC', [employeeId]);
    return result.rows;
  }
  const store = getStore();
  return store.reimbursements.filter((entry) => entry.employee_id === employeeId).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

async function listPendingForManager(managerId) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query(
      `SELECT r.* FROM reimbursements r
       JOIN employee_assignments a ON a.employee_id = r.employee_id
       WHERE a.manager_id = $1 AND r.rm_approved = false AND r.status = 'PENDING' ORDER BY r.created_at DESC`,
      [managerId]
    );
    return result.rows;
  }
  const store = getStore();
  return store.reimbursements.filter((entry) => entry.status === 'PENDING' && entry.rm_approved === false && store.assignments.some((a) => a.employee_id === entry.employee_id && a.manager_id === managerId));
}

async function listPendingForApe() {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query("SELECT * FROM reimbursements WHERE rm_approved = true AND ape_approved = false AND status = 'PENDING' ORDER BY created_at DESC");
    return result.rows;
  }
  const store = getStore();
  return store.reimbursements.filter((entry) => entry.rm_approved === true && entry.ape_approved === false && entry.status === 'PENDING');
}

async function listApprovedByApe() {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query("SELECT * FROM reimbursements WHERE ape_approved = true ORDER BY created_at DESC");
    return result.rows;
  }
  const store = getStore();
  return store.reimbursements.filter((entry) => entry.ape_approved === true);
}

async function getReimbursementById(id) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM reimbursements WHERE id = $1', [id]);
    return result.rows[0] || null;
  }
  const store = getStore();
  return store.reimbursements.find((entry) => entry.id === id) || null;
}

async function updateReimbursement(id, updates) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const fields = [];
    const values = [];
    Object.entries(updates).forEach(([key, value], index) => {
      fields.push(`${key} = $${index + 1}`);
      values.push(value);
    });
    values.push(id);
    const result = await pool.query(`UPDATE reimbursements SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`, values);
    return result.rows[0];
  }
  const store = getStore();
  const entry = store.reimbursements.find((item) => item.id === id);
  if (!entry) {
    return null;
  }
  Object.assign(entry, updates);
  entry.updated_at = new Date().toISOString();
  return entry;
}

module.exports = {
  createReimbursement,
  listReimbursementsForEmployee,
  listPendingForManager,
  listPendingForApe,
  listApprovedByApe,
  getReimbursementById,
  updateReimbursement,
};
