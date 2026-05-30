const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'questions.db');
const db = new sqlite3.Database(dbPath);

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function initDatabase() {
  await runAsync(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      prompt TEXT NOT NULL,
      answer TEXT NOT NULL,
      question_type TEXT DEFAULT 'input',
      options TEXT DEFAULT '[]',
      subcategory TEXT DEFAULT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const columns = await allAsync("PRAGMA table_info('questions')");
  const columnNames = columns.map(column => column.name);
  if (!columnNames.includes('question_type')) {
    await runAsync("ALTER TABLE questions ADD COLUMN question_type TEXT DEFAULT 'input'");
  }
  if (!columnNames.includes('options')) {
    await runAsync("ALTER TABLE questions ADD COLUMN options TEXT DEFAULT '[]'");
  }
  if (!columnNames.includes('subcategory')) {
    await runAsync("ALTER TABLE questions ADD COLUMN subcategory TEXT DEFAULT NULL");
  }
}

async function getQuestionsByCategory(category) {
  const rows = await allAsync(
    'SELECT id, prompt, answer, question_type AS questionType, options, subcategory FROM questions WHERE category = ? ORDER BY id',
    [category]
  );
  return rows.map(row => ({
    ...row,
    options: row.options ? JSON.parse(row.options) : []
  }));
}

async function addQuestion({ category, prompt, answer, questionType = 'input', options = [], subcategory = null }) {
  const result = await runAsync(
    'INSERT INTO questions (category, prompt, answer, question_type, options, subcategory) VALUES (?, ?, ?, ?, ?, ?)',
    [category, prompt, answer, questionType, JSON.stringify(options), subcategory]
  );
  return result.lastID;
}

async function updateQuestion({ id, prompt, answer, questionType = 'input', options = [], subcategory = null }) {
  const result = await runAsync(
    'UPDATE questions SET prompt = ?, answer = ?, question_type = ?, options = ?, subcategory = ? WHERE id = ?',
    [prompt, answer, questionType, JSON.stringify(options), subcategory, id]
  );
  return result.changes;
}

async function deleteQuestion(id) {
  const result = await runAsync('DELETE FROM questions WHERE id = ?', [id]);
  return result.changes;
}

module.exports = {
  initDatabase,
  getQuestionsByCategory,
  addQuestion,
  updateQuestion,
  deleteQuestion
};


