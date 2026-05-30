const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

const categories = {
  prepositions: {
    title: 'Prepositions'
  },
  conditionals: {
    title: 'Conditionals'
  },
  phrasalVerbs: {
    title: 'Phrasal verbs'
  },
  modalVerbs: {
    title: 'Modal verbs'
  }
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/categories', (req, res) => {
  res.json(categories);
});

app.get('/api/questions', async (req, res) => {
  try {
    const category = req.query.category;
    if (!category || !categories[category]) {
      return res.status(400).json({ error: 'A valid category is required.' });
    }

    const questions = await db.getQuestionsByCategory(category);
    res.json({ category, ...categories[category], questions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to load questions.' });
  }
});

app.post('/api/questions', async (req, res) => {
  try {
    const { category, prompt, answer, questionType = 'input', options = [], subcategory = null } = req.body;
    if (!category || !prompt || !answer || !categories[category]) {
      return res.status(400).json({ error: 'category, prompt, and answer are required.' });
    }
    if (!['input', 'select'].includes(questionType)) {
      return res.status(400).json({ error: 'Invalid questionType. Use input or select.' });
    }
    if (questionType === 'select') {
      if (!Array.isArray(options) || options.length < 2) {
        return res.status(400).json({ error: 'Select questions require at least two options.' });
      }
      if (!options.includes(answer)) {
        return res.status(400).json({ error: 'Answer must match one of the provided options.' });
      }
    }

    const id = await db.addQuestion({ category, prompt, answer, questionType, options, subcategory });
    res.status(201).json({ id, category, prompt, answer, questionType, options, subcategory });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to save the new question.' });
  }
});

app.put('/api/questions/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { prompt, answer, questionType = 'input', options = [], subcategory = null } = req.body;
    if (!id || !prompt || !answer) {
      return res.status(400).json({ error: 'Valid id, prompt, and answer are required.' });
    }
    if (!['input', 'select'].includes(questionType)) {
      return res.status(400).json({ error: 'Invalid questionType. Use input or select.' });
    }
    if (questionType === 'select') {
      if (!Array.isArray(options) || options.length < 2) {
        return res.status(400).json({ error: 'Select questions require at least two options.' });
      }
      if (!options.includes(answer)) {
        return res.status(400).json({ error: 'Answer must match one of the provided options.' });
      }
    }

    const changes = await db.updateQuestion({ id, prompt, answer, questionType, options, subcategory });
    if (!changes) {
      return res.status(404).json({ error: 'Question not found.' });
    }

    res.json({ id, prompt, answer, questionType, options, subcategory });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to update the question.' });
  }
});

app.delete('/api/questions/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Valid id is required.' });
    }

    const changes = await db.deleteQuestion(id);
    if (!changes) {
      return res.status(404).json({ error: 'Question not found.' });
    }

    res.json({ id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to delete the question.' });
  }
});

(async () => {
  try {
    await db.initDatabase();
    app.listen(PORT, () => {
      console.log(`English Exercises app running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
})();
