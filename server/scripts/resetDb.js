const fs = require('fs');
const path = require('path');

const dbDir = path.join(__dirname, '..', 'db');
const targets = [
  'expense_tracker.db',
  'expense_tracker.db-wal',
  'expense_tracker.db-shm',
  'expense_tracker.db-journal',
];

for (const file of targets) {
  const filePath = path.join(dbDir, file);
  if (!fs.existsSync(filePath)) continue;
  try {
    fs.unlinkSync(filePath);
    console.log(`Removed ${file}`);
  } catch (err) {
    console.error(`Could not remove ${file} — stop the server first, then retry.`, err.message);
    process.exit(1);
  }
}

require('../db/init');
console.log('Database reset. Fresh schema created at server/db/expense_tracker.db');
