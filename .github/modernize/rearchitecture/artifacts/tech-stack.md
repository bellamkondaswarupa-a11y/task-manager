# Existing Technology Stack

## Language and Runtime

- JavaScript using CommonJS modules.
- Node.js runtime observed during discovery: v22.24.0; `package.json` does not declare an `engines` range.
- npm observed during discovery: v10.9.9.
- Browser code is plain JavaScript with no transpilation or bundler configured.

## Frameworks and Dependencies

| Package | Manifest range | Locked version | Role |
|---|---|---:|---|
| `express` | `^4.19.2` | `4.22.3` | HTTP server, routing, JSON parsing, static file hosting |
| `better-sqlite3` | `^11.0.0` | `11.10.0` | Synchronous SQLite access |
| `@playwright/test` | `^1.48.0` | `1.66.1` | Browser and API end-to-end tests |

## Commands and Configuration

- `npm start`: runs `node server.js`.
- `npm test`: runs `playwright test`.
- `npm run build`: invokes `bash build.sh`; the script runs `npm ci`, tests, and creates a tarball under `dist/`.
- `PORT`: optional HTTP port, default 3000.
- `DB_PATH`: optional SQLite file path, default `data/tasks.db`.
- Playwright uses `http://localhost:3100` and a test database under `data/`.

No separate compiler, ORM, authentication library, frontend framework, or API schema generator is configured.

## Dependency Update Assessment

A local npm-check-updates scan reported newer available versions for the three direct dependencies. It did not modify the manifest or lockfile and did not constitute a vulnerability scan.
