const express = require('express');
const path = require('path');

const PRIORITIES = ['Low', 'Medium', 'High'];

function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  const parseId = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ error: 'Invalid id' });
      return null;
    }
    return id;
  };

  const parseTitle = (value, res) => {
    const title = typeof value === 'string' ? value.trim() : '';
    if (!title || title.length > 100) {
      res.status(400).json({ error: 'Title is required (max 100 characters)' });
      return null;
    }
    return title;
  };

  app.get('/api/tasks', (req, res) => {
    const q = String(req.query.q || '').trim();
    const status = req.query.status;
    const priority = req.query.priority;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const where = ['title LIKE ?'];
    const params = [`%${q}%`];
    if (status === 'open') where.push('done = 0');
    else if (status === 'done') where.push('done = 1');
    if (priority) {
      if (!PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority' });
      where.push('priority = ?');
      params.push(priority);
    }
    const clause = where.join(' AND ');
    const total = db.prepare(`SELECT COUNT(*) AS c FROM tasks WHERE ${clause}`).get(...params).c;
    const items = db
      .prepare(`SELECT id, title, priority, due_date AS dueDate, done FROM tasks
                WHERE ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, (page - 1) * limit);
    res.json({ items, total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) });
  });

  app.post('/api/tasks', (req, res) => {
    const { priority = 'Medium', dueDate } = req.body || {};
    const title = parseTitle(req.body?.title, res);
    if (title === null) return;
    if (!PRIORITIES.includes(priority))
      return res.status(400).json({ error: 'Priority must be Low, Medium or High' });
    if (dueDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(dueDate)))
        return res.status(400).json({ error: 'Invalid due date' });
      if (dueDate < new Date().toISOString().slice(0, 10))
        return res.status(400).json({ error: 'Due date cannot be in the past' });
    }
    const r = db
      .prepare('INSERT INTO tasks(title, priority, due_date) VALUES (?,?,?)')
      .run(title, priority, dueDate || null);
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });

  app.patch('/api/tasks/:id', (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const title = parseTitle(req.body?.title, res);
    if (title === null) return;
    const r = db.prepare('UPDATE tasks SET title = ? WHERE id = ?').run(title, id);
    if (!r.changes) return res.status(404).json({ error: 'Task not found' });
    res.json({ ok: true });
  });

  app.patch('/api/tasks/:id/toggle', (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const r = db.prepare('UPDATE tasks SET done = 1 - done WHERE id = ?').run(id);
    if (!r.changes) return res.status(404).json({ error: 'Task not found' });
    res.json({ ok: true });
  });

  // Must precede /:id, which would otherwise match "completed"
  app.delete('/api/tasks/completed', (req, res) => {
    const r = db.prepare('DELETE FROM tasks WHERE done = 1').run();
    res.json({ removed: r.changes });
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const r = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    if (!r.changes) return res.status(404).json({ error: 'Task not found' });
    res.sendStatus(204);
  });

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed')
      return res.status(400).json({ error: 'Malformed JSON body' });
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}
module.exports = { createApp };