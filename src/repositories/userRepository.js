const bcrypt = require('bcryptjs');
const { getMode, getPool, getStore, makeId } = require('../config/database');
const { AppError } = require('../utils/errors');

async function createUser({ name, email, password, role = 'EMP' }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const id = makeId();
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query(
      'INSERT INTO users(id, name, email, password, role) VALUES($1, $2, $3, $4, $5) RETURNING id, name, email, role',
      [id, name, email, passwordHash, role]
    );
    return { id, name, email, role: result.rows[0].role };
  }
  const store = getStore();
  const created = { id, name, email, password: passwordHash, role };
  store.users.push(created);
  return { id, name, email, role };
}

async function getUserByEmail(email) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  }
  const store = getStore();
  return store.users.find((u) => u.email === email) || null;
}

async function getUserById(id) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  }
  const store = getStore();
  return store.users.find((u) => u.id === id) || null;
}

async function listUsers() {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('SELECT id, name, email, role FROM users ORDER BY name');
    return result.rows;
  }
  const store = getStore();
  return store.users.map(({ id, name, email, role }) => ({ id, name, email, role }));
}

async function updateUserRole(userId, role) {
  if (getMode() === 'postgres') {
    const pool = getPool();
    const result = await pool.query('UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role', [role, userId]);
    if (!result.rowCount) {
      throw new AppError('User not found', 404);
    }
    return result.rows[0];
  }
  const store = getStore();
  const entry = store.users.find((u) => u.id === userId);
  if (!entry) {
    throw new AppError('User not found', 404);
  }
  entry.role = role;
  return { id: entry.id, name: entry.name, email: entry.email, role: entry.role };
}

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  listUsers,
  updateUserRole,
};
