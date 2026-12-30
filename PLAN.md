# Plan: Task Manager enhancements

## Scope

- Epic MLG1-1: Task Manager enhancements
- MLG1-5: Edit task title (`PATCH /api/tasks/:id`)
- MLG1-2: Clear completed tasks (`DELETE /api/tasks/completed`)
- MLG1-3: Playwright tests for new features
- MLG1-4: Plan, README and build script

## Milestones

1. [x] Preserve the existing title-edit and completed-task API behavior.
2. [x] Keep Clear completed disabled when no completed tasks exist; derive its state from the global completed count, not the visible filter.
3. [x] Add Playwright coverage for title-edit cancellation and the clear-action empty state.
4. [x] Update the README and synchronize Jira references with the MLG1 backlog.
5. [x] Run `npm test`; all 16 Playwright tests pass.
6. [x] Run `build.sh` through Git Bash after approval; it restored dependencies, passed all tests, and created `dist/task-manager-1.0.0.tgz`.
7. [x] Verify the local app responds at `http://localhost:3000`.

## Definition of done

- [x] All 16 Playwright tests pass.
- [x] Packaging build executed after separate approval.
- [x] Implementation reviewed.
- [ ] PR reviewed and merged into `main`.

Jira issue statuses remain unchanged; no issues were marked complete.

## Known issues

- Add clears the title box only after the save returns, so text typed for the next task in that window is lost.
- Request body errors other than malformed JSON (such as an oversized payload) return 500.
