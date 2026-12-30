# Task Manager

A small task list app: an Express API, a SQLite database (`better-sqlite3`) and a plain HTML/JavaScript UI.

## Task actions

Use **Edit** beside a task to change its title. **Clear completed** requires confirmation and is disabled when there are no completed tasks; it remains available when completed tasks are hidden by the current search or filters.

## Run

```sh
npm ci
npm start
```

Open http://localhost:3000.

| Variable  | Default         | Purpose                |
|-----------|-----------------|------------------------|
| `PORT`    | `3000`          | HTTP port              |
| `DB_PATH` | `data/tasks.db` | SQLite database file   |

The database is created and migrated (`db/migrations/`) on startup.

## Test

```sh
npx playwright install chromium   # first time only
npm test
```

The Playwright tests start their own server on port 3100 with a fresh database under `data/`. The HTML report is written to `reports/html/`.

## Build

```sh
bash build.sh
```

This runs `npm ci` and `npm test`, then writes `dist/task-manager-<version>.tgz`. No package is produced if a test fails.

On Windows, run it from Git Bash. `npm run build` works only where `bash` is on the PATH that npm uses.

To run a built package:

```sh
mkdir task-manager
tar -xzf task-manager-1.0.0.tgz -C task-manager
cd task-manager
npm ci --omit=dev
npm start
```

## API

Request and response bodies are JSON. Errors have the form `{"error": "message"}`.

| Method and path              | Body                             | Success                   |
|------------------------------|----------------------------------|---------------------------|
| `GET /api/tasks`             |                                  | `200` page of tasks       |
| `POST /api/tasks`            | `{"title", "priority", "dueDate"}` | `201` `{"id": 1}`       |
| `PATCH /api/tasks/:id`       | `{"title"}`                      | `200` `{"ok": true}`      |
| `PATCH /api/tasks/:id/toggle` |                                 | `200` `{"ok": true}`      |
| `DELETE /api/tasks/:id`      |                                  | `204` no body             |
| `DELETE /api/tasks/completed` |                                 | `200` `{"removed": 2}`    |

### List parameters

| Parameter  | Default | Notes                                    |
|------------|---------|------------------------------------------|
| `q`        |         | Matches part of the title                |
| `status`   | all     | `open` or `done`                         |
| `priority` | all     | `Low`, `Medium` or `High`                |
| `page`     | `1`     |                                          |
| `limit`    | `10`    | Maximum 50                               |

Tasks are returned newest first:

```json
{
  "items": [{ "id": 1, "title": "Write report", "priority": "High", "dueDate": null, "done": 0 }],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

### Validation

- `title`: required, at most 100 characters after trimming.
- `priority`: `Low`, `Medium` (default) or `High`.
- `dueDate`: optional, `YYYY-MM-DD`, not before today (UTC).

### Errors

| Status | Cause                                                        |
|--------|--------------------------------------------------------------|
| `400`  | Failed validation, invalid `id`, or malformed JSON           |
| `404`  | Task not found                                               |
| `500`  | Unexpected server error                                      |
