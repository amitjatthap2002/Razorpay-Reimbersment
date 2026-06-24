const { initializeDatabase } = require('../src/config/database');

(async () => {
  await initializeDatabase();
  console.log('Migrations complete');
})();
