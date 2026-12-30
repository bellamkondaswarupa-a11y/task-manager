# Feature Specification: Task Manager Enhancements

> Governed by: No project constitution was found during discovery.

- **Feature Branch**: `001-task-manager-enhancements`
- **Created**: 2026-12-30
- **Status**: Implemented; human review complete
- **Input**: Jira Epic MLG1-1, with Stories MLG1-2 and MLG1-5

## Scope Baseline

- **Discovery method**: Reviewed the application routes, browser UI, database migrations, README, plan, and Playwright tests.
- **Total items discovered**: 8 user-facing or observable capabilities.
- **Items in scope**: 2 requested enhancements: editing task titles and clearing completed tasks.
- **Out of scope**: New task fields, authentication, deployment changes, and dependency upgrades.

## User Scenarios & Testing

### User Story 1 — Edit a task title (Priority: P1)

As a Task Manager user, I want to correct or rename a task so its title stays useful without recreating the task.

**Why this priority**: Users need to correct task details while preserving the task and its completion state.

**Independent Test**: Create a task, change its title, and verify that the updated task appears after refresh and the old title is absent.

**Acceptance Scenarios**:

1. **Given** a task with a valid title, **When** the user saves a non-empty title of at most 100 characters, **Then** that task shows the new title and no duplicate is created.
2. **Given** a task, **When** the user cancels editing, **Then** the original title remains unchanged.
3. **Given** a task, **When** the user submits a blank, whitespace-only, or overlong title, **Then** the edit is rejected and the original title remains.
4. **Given** a saved title change, **When** the user refreshes the page, **Then** the updated title remains.

### User Story 2 — Clear completed tasks (Priority: P1)

As a Task Manager user, I want to remove completed tasks together so I can focus on unfinished work.

**Why this priority**: Clearing completed work keeps the active task list focused and avoids repetitive individual deletions.

**Independent Test**: Create completed and incomplete tasks, confirm the bulk-clear action, and verify that all completed tasks are removed while incomplete tasks remain.

**Acceptance Scenarios**:

1. **Given** at least one completed task, **When** the user confirms Clear completed, **Then** all completed tasks are removed and incomplete tasks remain.
2. **Given** completed tasks, **When** the user cancels the confirmation, **Then** no tasks are removed.
3. **Given** no completed tasks, **When** the user views the task controls, **Then** the Clear completed control is hidden or disabled.
4. **Given** completed tasks outside the currently visible page or filter, **When** the user confirms Clear completed, **Then** all completed tasks are removed, not only the visible subset.

### Edge Cases

- Empty, whitespace-only, and over-100-character titles are rejected without changing the saved title.
- Clearing when no tasks are completed removes zero tasks and must not affect incomplete tasks.
- Canceling a bulk clear leaves the entire task list unchanged.
- Bulk clear applies to all completed tasks, regardless of the currently selected page or filter.

## Requirements

### Functional Requirements

- **REQ-001**: The system MUST let a user edit the title of an existing task.
- **REQ-002**: The system MUST trim titles and reject blank titles or titles longer than 100 characters without replacing the saved title.
- **REQ-003**: The system MUST preserve a successfully updated title after a page refresh and MUST preserve the original title when editing is canceled.
- **REQ-004**: The system MUST provide a bulk action to remove completed tasks after explicit user confirmation.
- **REQ-005**: The bulk action MUST remove all completed tasks and MUST preserve every incomplete task.
- **REQ-006**: The system MUST hide or disable the bulk-clear control when no completed tasks exist.

### Key Entities

- **Task**: A user-managed item with a title, completion state, priority, and optional due date.

### Assumptions

- Users share the Task Manager's current task list; no per-user permissions are in scope.
- The existing 100-character title limit remains in effect.
- Clear completed applies to all completed tasks, not just tasks currently visible after filtering or pagination.
- A confirmation is required before a bulk clear.

## Success Criteria

### Measurable Outcomes

- **SC-001**: In the title-edit scenarios, every accepted title is visible after refresh, and the old title does not remain as a second task.
- **SC-002**: In the bulk-clear scenario, 100% of completed tasks are removed and 0 incomplete tasks are removed.
- **SC-003**: Invalid title attempts leave the saved title unchanged.
- **SC-004**: With zero completed tasks, the Clear completed control is not actionable.
