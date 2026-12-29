ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'Medium'
  CHECK (priority IN ('Low','Medium','High'));
ALTER TABLE tasks ADD COLUMN due_date TEXT;
ALTER TABLE tasks ADD COLUMN done INTEGER NOT NULL DEFAULT 0;
CREATE INDEX idx_tasks_title ON tasks(title);