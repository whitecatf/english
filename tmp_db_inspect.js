const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'questions.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, err => {
  if (err) {
    console.error('OPEN ERR', err.message);
    process.exit(1);
  }
});
function all(sql) {
  return new Promise((resolve, reject) => db.all(sql, (err, rows) => err ? reject(err) : resolve(rows)));
}
(async () => {
  try {
    const cols = await all("PRAGMA table_info('questions')");
    console.log('COLUMNS', cols.map(c => c.name).join(','));
    const count = await all("SELECT COUNT(*) AS count FROM questions WHERE category='phrasalVerbs'");
    console.log('PHRASAL COUNT', count[0].count);
    const rows = await all("SELECT id, prompt, answer, subcategory FROM questions WHERE category='phrasalVerbs' ORDER BY id LIMIT 10");
    console.log('SAMPLE', rows);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    db.close();
  }
})();
