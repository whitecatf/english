const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'questions.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, err => {
  if (err) {
    console.error('OPEN ERR', err.message);
    process.exit(1);
  }
});
function run(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function (err) {
    if (err) return reject(err);
    resolve(this);
  }));
}
(async () => {
  try {
    const cols = await new Promise((resolve, reject) => db.all("PRAGMA table_info('questions')", (err, rows) => err ? reject(err) : resolve(rows)));
    const colNames = cols.map(c => c.name);
    if (!colNames.includes('subcategory')) {
      await run("ALTER TABLE questions ADD COLUMN subcategory TEXT DEFAULT NULL");
      console.log('Added subcategory column');
    } else {
      console.log('subcategory column already exists');
    }

    await run("DELETE FROM questions WHERE category = ?", ['phrasalVerbs']);
    console.log('Deleted existing phrasalVerbs questions');

    const data = [
      { prompt: 'Type the phrasal verb: bring up', answer: 'bring up', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: get across', answer: 'get across', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: call back', answer: 'call back', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: call off', answer: 'call off', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: look forward to', answer: 'look forward to', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: reach out', answer: 'reach out', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: put together', answer: 'put together', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: make up', answer: 'make up', subcategory: 'Communication and social interaction' },
      { prompt: 'Type the phrasal verb: hand over', answer: 'hand over', subcategory: 'Communication and social interaction' },

      { prompt: 'Type the phrasal verb: get along', answer: 'get along', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: look after', answer: 'look after', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: look out for', answer: 'look out for', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: put up with', answer: 'put up with', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: stand someone up', answer: 'stand someone up', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: fit in with', answer: 'fit in with', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: hang out', answer: 'hang out', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: see off', answer: 'see off', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: drop off', answer: 'drop off', subcategory: 'Relationships and people' },
      { prompt: 'Type the phrasal verb: keep away', answer: 'keep away', subcategory: 'Relationships and people' },

      { prompt: 'Type the phrasal verb: cheer up', answer: 'cheer up', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: get over', answer: 'get over', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: let down', answer: 'let down', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: break down', answer: 'break down', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: get (sb) down', answer: 'get (sb) down', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: face up to', answer: 'face up to', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: give in', answer: 'give in', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: give up', answer: 'give up', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: fall apart', answer: 'fall apart', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: keep in', answer: 'keep in', subcategory: 'Emotions and reactions' },
      { prompt: 'Type the phrasal verb: keep down', answer: 'keep down', subcategory: 'Emotions and reactions' },

      { prompt: 'Type the phrasal verb: go on', answer: 'go on', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: go up', answer: 'go up', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: come up', answer: 'come up', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: start over', answer: 'start over', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: roll out', answer: 'roll out', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: take over', answer: 'take over', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: push back', answer: 'push back', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: set aside', answer: 'set aside', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: save up', answer: 'save up', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: cut down', answer: 'cut down', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: come out', answer: 'come out', subcategory: 'Change and progress' },
      { prompt: 'Type the phrasal verb: take hold', answer: 'take hold', subcategory: 'Change and progress' },

      { prompt: 'Type the phrasal verb: get on/get off', answer: 'get on/get off', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: check in/check out', answer: 'check in/check out', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: come back', answer: 'come back', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: go ahead', answer: 'go ahead', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: go around', answer: 'go around', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: run into/bump into', answer: 'run into/bump into', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: stop over', answer: 'stop over', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: get away', answer: 'get away', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: ride it out', answer: 'ride it out', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: get in', answer: 'get in', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: get around', answer: 'get around', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: get around to', answer: 'get around to', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: go without', answer: 'go without', subcategory: 'Movement and travel' },
      { prompt: 'Type the phrasal verb: hold up', answer: 'hold up', subcategory: 'Movement and travel' },

      { prompt: 'Type the phrasal verb: carry out', answer: 'carry out', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: deal with', answer: 'deal with', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: get down to', answer: 'get down to', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: keep up with', answer: 'keep up with', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: put off', answer: 'put off', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: set up', answer: 'set up', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: take up', answer: 'take up', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: follow through', answer: 'follow through', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: push through', answer: 'push through', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: go over', answer: 'go over', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: fill in', answer: 'fill in', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: keep to', answer: 'keep to', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: pan out', answer: 'pan out', subcategory: 'Work, study and effort' },
      { prompt: 'Type the phrasal verb: end up', answer: 'end up', subcategory: 'Work, study and effort' },

      { prompt: 'Type the phrasal verb: wake up', answer: 'wake up', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: get up', answer: 'get up', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: turn on/turn off', answer: 'turn on/turn off', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: put on/take off', answer: 'put on/take off', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: set out/set off', answer: 'set out/set off', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: hurry up', answer: 'hurry up', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: pull on', answer: 'pull on', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: dress up', answer: 'dress up', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: do up', answer: 'do up', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: try on', answer: 'try on', subcategory: 'Daily routine and actions' },
      { prompt: 'Type the phrasal verb: take back', answer: 'take back', subcategory: 'Daily routine and actions' },

      { prompt: 'Type the phrasal verb: pick up', answer: 'pick up', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: keep up', answer: 'keep up', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: keep on', answer: 'keep on', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: catch up', answer: 'catch up', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: come up with', answer: 'come up with', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: look around', answer: 'look around', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: look for', answer: 'look for', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: take hold', answer: 'take hold', subcategory: 'Learning and improvement' },
      { prompt: 'Type the phrasal verb: come out', answer: 'come out', subcategory: 'Learning and improvement' },

      { prompt: 'Type the phrasal verb: figure out', answer: 'figure out', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: find out', answer: 'find out', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: track down', answer: 'track down', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: deal with', answer: 'deal with', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: sort out', answer: 'sort out', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: back up', answer: 'back up', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: pay off', answer: 'pay off', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: run out', answer: 'run out', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: break up', answer: 'break up', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: go without', answer: 'go without', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: cut down', answer: 'cut down', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: take back', answer: 'take back', subcategory: 'Problems and solutions' },
      { prompt: 'Type the phrasal verb: hand over', answer: 'hand over', subcategory: 'Problems and solutions' }
    ];

    for (const question of data) {
      await run(
        'INSERT INTO questions (category, prompt, answer, question_type, options, subcategory) VALUES (?, ?, ?, ?, ?, ?)',
        ['phrasalVerbs', question.prompt, question.answer, 'input', '[]', question.subcategory]
      );
    }
    console.log('Inserted', data.length, 'phrasal verb questions');
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  } finally {
    db.close();
  }
})();
