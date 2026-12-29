const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

function openDb(file = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'tasks.db')) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY)');
  const dir = path.join(__dirname, '..', 'db', 'migrations');
  const applied = new Set(db.prepare('SELECT name FROM schema_migrations').all().map(r => r.name));
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
    if (applied.has(f)) continue;
    db.transaction(() => {
      db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
      db.prepare('INSERT INTO schema_migrations(name) VALUES (?)').run(f);
    })();
  }
  return db;
}
module.exports = { openDb };