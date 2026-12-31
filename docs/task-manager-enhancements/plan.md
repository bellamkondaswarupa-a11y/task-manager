# Implementation Plan: Task Manager Enhancements

**Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## Summary

The title-edit and clear-completed behaviors are implemented, including the empty-state control behavior. The updated Playwright suite covers cancellation, disabled-at-zero, filter-independent availability, and bulk-clear behavior. The implementation preserves existing REST contracts and the database schema.

## Technical Context

- **Language/Version**: JavaScript, Node.js v22.24.0 observed locally
- **Primary Dependencies**: Express 4.22.3, better-sqlite3 11.10.0, @playwright/test 1.66.1 (locked versions)
- **Storage**: Existing SQLite `tasks` table; no schema change planned
- **Testing**: Playwright end-to-end suite; 16 tests passed after implementation
- **Target Platform**: Existing Node.js web application and browser UI
- **Performance Goals**: No numeric performance target is specified. The completed-task check should request at most one matching task and use the API's existing `total` field.
- **Constraints**: Preserve current task API request/response contracts, title trimming and 100-character limit, confirmation before bulk deletion, and current database schema. Do not upgrade dependencies as part of this feature.

## Constitution Check

No project `constitution.md` was found. There are no recorded project principles to evaluate. The plan uses the existing runtime, API, and schema and avoids unrelated dependency or architecture changes.

## Applied Guidelines

- No migration or framework-transformation guideline applies: the feature stays on the existing JavaScript/Express stack.

## Implementation Steps

### Phase 3: User Story 1 — Edit a task title (Priority: P1)

**Goal**: Preserve the existing title-edit behavior while the related UI is updated.

**Independent Test**: Playwright verifies a valid rename, persistence after refresh, cancel behavior, invalid titles, and a missing task.

#### Step 3.1: Preserve and verify title editing

- **Requirements**: REQ-001, REQ-002, REQ-003
- **Design inputs**: `units/task-manager-api/behavior.yaml`, `units/task-manager-ui/behavior.yaml`, and the edit-title row in `wire_contracts.yaml`.
- **Description**: The implementation already satisfies these requirements. Do not rewrite it; add direct Playwright coverage for prompt cancellation, then run title-edit regression scenarios after the clear-completed UI change.

### Phase 4: User Story 2 — Clear completed tasks (Priority: P1)

**Goal**: Keep bulk clearing behavior intact and make the action unavailable when no completed tasks exist.

**Independent Test**: Verify the action is disabled with zero completed tasks, becomes enabled when a completed task exists, and still clears completed tasks without removing incomplete tasks.

#### Step 4.1: Add an empty-state acceptance test

- **Requirements**: REQ-004, REQ-005, REQ-006
- **Design inputs**: `units/task-manager-ui/behavior.yaml`, `units/task-manager-api/behavior.yaml`, and the clear-completed row in `wire_contracts.yaml`.
- **Description**: Add a Playwright test that first observes a disabled action when no completed tasks exist, then observes it enabled once a task is completed. Include a filtered-list case so the global completed count is not mistaken for the currently visible count. Run this test before implementing the UI change and confirm it fails for the current behavior.

#### Step 4.2: Derive the control state from completed-task count

- **Requirements**: REQ-006
- **Design inputs**: `wire_contracts.yaml` (`GET /api/tasks`) and `data-model.md`.
- **Description**: Render the Clear completed button disabled initially in `public/index.html`. In `public/app.js`, query the existing list endpoint with `status=done`, `page=1`, and `limit=1`; use its unfiltered-by-search completed `total` to enable the button only when at least one completed task exists. Keep the existing clear confirmation and `DELETE /api/tasks/completed` contract; do not add a route or schema field.

#### Step 4.3: Preserve bulk-clear behavior

- **Requirements**: REQ-004, REQ-005, REQ-006
- **Design inputs**: `units/task-manager-ui/behavior.yaml`, `units/task-manager-api/behavior.yaml`, and `wire_contracts.yaml`.
- **Description**: Verify confirmation cancellation leaves the list unchanged; confirmation removes all completed tasks, preserves incomplete tasks, and disables the action again when no completed tasks remain.

### Phase 5: Documentation and validation

#### Step 5.1: Synchronize feature documentation and tracking

- **Requirements**: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006
- **Design inputs**: `spec.md`, `analysis.md`, and `requirements-checklist.md`.
- **Description**: Update `README.md`, `PLAN.md`, and the enhancement analysis/checklist to reflect the verified behavior, the remaining gap resolution, and the actual MLG1 Jira keys. Do not mark Jira issues complete until implementation and review evidence are available.

#### Step 5.2: Run final validation and record evidence

- **Requirements**: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006
- **Design inputs**: All per-unit behavior artifacts and the Playwright acceptance scenarios.
- **Description**: Run the focused Story tests and the full `npm test` suite after the implementation. Review the build packaging contract in `build.sh`; it invokes `npm ci`, so executing the build is deferred unless dependency restoration is separately authorized.

## Project Structure

```text
public/
  app.js                 # Completed-count UI state and task interactions
  index.html             # Initially disabled clear-completed control
tests/
  tasks.spec.js          # Playwright acceptance and regression tests
docs/task-manager-enhancements/
  analysis.md
  requirements-checklist.md
  spec.md
  plan.md
  checkpoints/
    spec-to-plan.yaml
    plan-to-tasks.yaml
```

No API route, database migration, new package, or framework change is planned.

## Testing Strategy

- **appType**: Mixed browser UI and HTTP API.
- **Critical user journeys**:
  1. Rename a task, reject blank/overlong titles, cancel, and verify persistence.
  2. Cancel bulk clear and verify no task changes.
  3. Confirm bulk clear removes completed tasks only and preserves incomplete tasks.
  4. Verify Clear completed is disabled at zero completed tasks and enabled when a completed task exists, independent of list filters.
- **primaryValidationStack**: Existing Playwright suite (`npm test`) against the local Node server and isolated SQLite database.
- **fallbackMatrix**:
  - `infra-tier`: No external infrastructure required; tests use SQLite.
  - `browser-tier`: Playwright Chromium; no fallback is planned because the current suite already runs successfully.
- **Environment requirements**: Node.js/npm and the Playwright browser already used by the existing suite.
- **knownGaps**: No capstone completion gaps remain. The add-input race and oversized-body error handling are deferred product risks. PR #2 is merged, all MLG1 issues are Done, and the packaged archive was started successfully with production dependencies and returned HTTP 200.
- **Test data strategy**: Use the existing per-run database configured by `playwright.config.js` and unique task titles in tests.
- **Acceptance criteria**: Every REQ scenario passes; no completed task remains after confirmed clear; no incomplete task is deleted; empty-state control is not actionable.
- **Validation review expectations**: Human review confirmed the filtered-list empty-state case, title-edit regression, full test result, and documentation/Jira traceability; PR #2 was merged and Jira MLG1-1 through MLG1-5 were transitioned to Done.

## Requirement Mapping

| REQ ID | Description | Plan Items | Implementation Evidence |
|--------|-------------|------------|------------------------|
| REQ-001 | Edit an existing task title | 3.1, 5.1, 5.2 | `public/app.js`, `src/app.js`, `tests/tasks.spec.js` |
| REQ-002 | Trim and validate title length | 3.1, 5.1, 5.2 | `src/app.js`, `tests/tasks.spec.js` |
| REQ-003 | Preserve title after save and cancel | 3.1, 5.1, 5.2 | `public/app.js`, `tests/tasks.spec.js` |
| REQ-004 | Confirm bulk clear of completed tasks | 4.1, 4.3, 5.1, 5.2 | `public/app.js`, `src/app.js`, `tests/tasks.spec.js` |
| REQ-005 | Remove completed tasks and preserve incomplete tasks | 4.1, 4.3, 5.1, 5.2 | `src/app.js`, `tests/tasks.spec.js` |
| REQ-006 | Disable the action when no completed tasks exist | 4.1, 4.2, 4.3, 5.1, 5.2 | `public/index.html`, `public/app.js`, `tests/tasks.spec.js` |

## Task Breakdown

### Phase 1: Setup

No scaffolding, package, or database setup is required; the existing project structure supports this change.

### Phase 2: Foundational

No blocking foundation change is required. Preserve the API and SQLite contracts documented in the architecture artifacts.

### Phase 3: User Story 1 — Edit a task title (Priority: P1)

- [x] T001 [US1] [Plan:3.1] Add a prompt-cancel Playwright scenario and run title-edit, validation, missing-task, and persistence scenarios in `tests/tasks.spec.js`; preserve the current implementation.

### Phase 4: User Story 2 — Clear completed tasks (Priority: P1)

- [x] T002 [US2] [Plan:4.1] Add Playwright coverage in `tests/tasks.spec.js` for disabled-at-zero and enabled-with-completed behavior, including when a filter hides the completed task; confirm the new assertion fails before implementation.
- [x] T003 [US2] [Plan:4.2] Add initial disabled state to `public/index.html` and derive the enabled state from the completed-task total in `public/app.js` using the existing GET API.
- [x] T004 [US2] [Plan:4.3] Run the bulk-clear acceptance scenarios in `tests/tasks.spec.js` to verify confirmation, cancellation, completed removal, incomplete preservation, and disabled state after clearing.

### Phase 5: Documentation and validation

- [x] T005 [Plan:5.1] Update `README.md`, `PLAN.md`, and `docs/task-manager-enhancements/analysis.md` plus `requirements-checklist.md` with verified behavior and correct MLG1 traceability.
- [x] T006 [Plan:5.2] Run the focused and full Playwright suite, review `build.sh`, and execute the approved packaging build through Git Bash.

### Execution Order

1. T001 added direct coverage for title-edit cancellation.
2. T002 added the empty-state acceptance case and confirmed it failed before implementation.
3. T003 implemented the UI-only state check without changing API or schema.
4. T004 verified bulk-clear acceptance; T005 synchronized documentation and Jira references.
5. T006 recorded the 16-test result and ran the approved packaging build, producing `dist/task-manager-1.0.0.tgz`.

No tasks are parallelized because the implementation and test tasks touch related UI behavior and the test-first sequence is intentional.
