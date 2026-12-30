# Project Structure

## Project Type

Full-stack web application: an Express HTTP server and a browser-based task list backed by SQLite.

## Modules and Layers

| Area | File count | Responsibility |
|---|---:|---|
| Root configuration and entry points | 9 | npm manifests, README, plan, server entrypoint, Playwright config, build script, Git attributes/ignore |
| `src/` | 2 | Express application routes and SQLite initialization |
| `public/` | 3 | Static HTML, browser JavaScript, and CSS |
| `db/migrations/` | 2 | Ordered SQLite schema migrations |
| `tests/` | 1 | Playwright end-to-end tests |
| `features/` | 1 | Gherkin feature inventory |

Counts are for files present in the corresponding areas during discovery; generated `.github/modernize/` outputs, dependency directories, databases, reports, and build output are excluded.

## Entry Points

- `server.js`: starts the Express application on `PORT` or port 3000.
- `src/app.js`: `createApp(db)` registers JSON parsing, static file serving, task API routes, and error handling.
- `public/index.html`: browser page served from the `public/` directory.
- `tests/tasks.spec.js`: Playwright suite; `playwright.config.js` starts a test server on port 3100.
- `build.sh`: runs dependency restoration, tests, and tar packaging.

## Functional Areas

- Task creation and validation.
- Task listing, title search, status/priority filtering, and pagination.
- Completion toggling, title editing, individual deletion, and bulk deletion of completed tasks.
- SQLite persistence and startup schema migration.
- Browser-driven end-to-end verification.

## Layers

1. **Presentation:** `public/index.html`, `public/app.js`, `public/styles.css`.
2. **HTTP/API:** Express routes and validation in `src/app.js`.
3. **Persistence:** `better-sqlite3` initialization in `src/db.js`; SQL migrations in `db/migrations/`.
4. **Verification and packaging:** Playwright tests/configuration, `features/tasks.feature`, and `build.sh`.

The UI communicates with the API over HTTP; it does not import server-side modules.
