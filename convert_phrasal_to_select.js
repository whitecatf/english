const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'questions.db');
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

async function convertPhrasalVerbsToSelect() {
  try {
    // Get all phrasal verbs
    const questions = await allAsync(
      "SELECT id, prompt, answer FROM questions WHERE category = 'phrasalVerbs' ORDER BY id"
    );

    console.log(`Found ${questions.length} phrasal verbs to convert`);

    // Get all answers to use for generating option sets
    const allAnswers = questions.map(q => q.answer);

    for (const question of questions) {
      // Generate options: the correct answer + 3 random other answers
      const otherAnswers = allAnswers.filter(a => a !== question.answer);
      const shuffled = otherAnswers.sort(() => 0.5 - Math.random());
      const selectedOptions = [question.answer, ...shuffled.slice(0, 3)];
      const finalOptions = selectedOptions.sort(() => 0.5 - Math.random());

      // Update the question with select type and options
      await runAsync(
        'UPDATE questions SET question_type = ?, options = ? WHERE id = ?',
        ['select', JSON.stringify(finalOptions), question.id]
      );

      console.log(`✓ Updated question ${question.id}: ${question.answer}`);
    }

    console.log('\n✅ All phrasal verbs have been converted to select type!');
    db.close();
  } catch (error) {
    console.error('Error:', error);
    db.close();
    process.exit(1);
  }
}

convertPhrasalVerbsToSelect();
