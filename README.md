# english-exercises

A simple Node.js website for practicing English exercises with Bootstrap and vanilla JavaScript.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. Open http://localhost:3000 in your browser.

## SQLite backend

- Questions are stored in `data/questions.db` using SQLite.
- New questions can be saved through the built-in browser form.
- API endpoints:
  - `GET /api/questions?category=<category>`
  - `POST /api/questions`

