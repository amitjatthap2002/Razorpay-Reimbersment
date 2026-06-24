const bcrypt = require('bcryptjs');
const { getMode, getPool, getStore } = require('../src/config/database');
const { v4: uuidv4 } = require('uuid');

(async () => {
  const mode = getMode();
  if (mode === 'postgres') {
    const pool = getPool();
    const passwordHash = await bcrypt.hash('CFO#ORG@April2026', 10);
    await pool.query(
      `INSERT INTO users (id, name, email, password, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      [uuidv4(), 'CFO', 'cfo@org.com', passwordHash, 'CFO']
    );
  } else {
    const store = getStore();
    if (!store.users.find((u) => u.email === 'cfo@org.com')) {
      store.users.push({
        id: uuidv4(),
        name: 'CFO',
        email: 'cfo@org.com',
        password: await bcrypt.hash('CFO#ORG@April2026', 10),
        role: 'CFO',
      });
    }
  }
  console.log('Seed data complete');
})();
