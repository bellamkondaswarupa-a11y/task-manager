# Plan: Task Manager enhancements

## Scope

- MMLG-2: Edit task title (`PATCH /api/tasks/:id`), and return 400 for malformed JSON bodies
- MMLG-3: Clear completed tasks (`DELETE /api/tasks/completed`)
- MMLG-4: Playwright tests for both features

## Milestones

1. [x] API: add PATCH and DELETE completed endpoints, with validation and 404 handling
2. [x] UI: Edit button and Clear completed button
3. [x] Tests: add Playwright tests for both features
4. [x] Run `npm test` and confirm all tests pass

## Definition of done

- [x] All Playwright tests pass (baseline 7 plus the new ones)
- [x] Each commit mentions its Jira key
- [ ] PR reviewed and merged into `main`

## Known issues

- Add clears the title box only after the save returns, so text typed for the next task in that window is lost.
- Request body errors other than malformed JSON (such as an oversized payload) return 500.
