# Existing Data Model

## Entities

### Task

Persisted in the `tasks` table.

| Field | SQLite type and constraints | Source |
|---|---|---|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | `db/migrations/001_init.sql:1` |
| `title` | `TEXT NOT NULL`; API trims and enforces a maximum length of 100 | `db/migrations/001_init.sql:3`; `src/app.js:20` |
| `created_at` | `TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP` | `db/migrations/001_init.sql:4` |
| `priority` | `TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High'))` | `db/migrations/002_enhancements.sql:1` |
| `due_date` | Nullable `TEXT` | `db/migrations/002_enhancements.sql:3` |
| `done` | `INTEGER NOT NULL DEFAULT 0` | `db/migrations/002_enhancements.sql:4` |

`idx_tasks_title` indexes `tasks(title)` (`db/migrations/002_enhancements.sql:5`).

### Schema Migration Record

`schema_migrations` is created at startup by `src/db.js:9`. It contains `name TEXT PRIMARY KEY` and records which SQL migration files have been applied.

## Relationships and Transactions

- No relationships between persisted entities are defined.
- Each task is independent.
- Each schema migration's SQL and corresponding migration-record insert run in a SQLite transaction (`src/db.js:14`).
- Request handlers use individual synchronous SQLite statements; no multi-statement request transaction is defined.
