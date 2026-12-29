\# Plan: Task Manager enhancements



\## Scope

\- MMLG-2: Edit task title (PATCH /api/tasks/:id)

\- MMLG-3: Clear completed tasks (DELETE /api/tasks/completed)

\- MMLG-4: Playwright tests for both features



\## Milestones

1\. API: add PATCH and DELETE completed endpoints, with validation and 404 handling

2\. UI: Edit button and Clear completed button

3\. Tests: add Playwright tests for both features

4\. Run `npm test` and confirm all tests pass



\## Definition of done

\- All Playwright tests pass (baseline 7 plus the new ones)

\- Each commit mentions its Jira key

\- PR reviewed and merged into main

