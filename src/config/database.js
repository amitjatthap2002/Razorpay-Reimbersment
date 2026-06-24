const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');

const state = {
  users: [],
  assignments: [],
  reimbursements: [],
};

let pool = null;
let mode = 'memory';

function getMode() {
  return mode;
}

function getStore() {
  return state;
}

function getPool() {
  return pool;
}

async function initializeDatabase() {
  if (process.env.DB_URL) {
    pool = new Pool({ connectionString: process.env.DB_URL });
    try {
      await pool.query('SELECT 1');
      mode = 'postgres';
      await runMigrations();
      console.log('Using PostgreSQL');
    } catch (error) {
      console.warn('PostgreSQL unavailable, falling back to in-memory store:', error.message);
      mode = 'memory';
    }
  } else {
    mode = 'memory';
    console.log('No DB_URL configured, using in-memory store');
  }
}

async function runMigrations() {
  if (!pool) {
    return;
  }

  const migrationPath = path.join(__dirname, '..', '..', 'migrations', '001_initial_schema.sql');
  const sql = fs.readFileSync(migrationPath, 'utf8');
  await pool.query(sql);
}

function makeId() {
  return uuidv4();
}

module.exports = {
  initializeDatabase,
  getMode,
  getStore,
  getPool,
  makeId,
};
