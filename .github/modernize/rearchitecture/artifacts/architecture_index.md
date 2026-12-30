# Architecture Index

## Implementation Guide

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

### Global Artifacts

- `unit_graph.yaml`
  - **Who reads:** All implementation workers.
  - **Use:** Unit boundaries, triggers, source anchors, API signatures, and dependencies.
  - **How to consume:** Select the assigned unit and follow its dependency and source-anchor entries.
- `wire_contracts.yaml`
  - **Who reads:** Workers changing or calling the HTTP API.
  - **Use:** Existing HTTP request, response, and error contracts.
  - **How to consume:** Filter rows by the `unit` field; all current API contracts are under `task-manager-api`.
- `shared_modules.yaml`
  - **Who reads:** Workers changing shared source modules.
  - **Use:** Shared-module ownership and usage.
  - **How to consume:** No cross-unit shared source modules were identified.
- `cross_unit_state.yaml`
  - **Who reads:** Workers changing state flow between units.
  - **Use:** Implicit cross-unit state transfers.
  - **How to consume:** No implicit flows were identified; UI-to-API state access is explicit HTTP plus SQLite persistence.
- `project-structure.md`
  - **Who reads:** All planning and implementation workers.
  - **Use:** Project type, layers, entry points, and functional areas.
- `tech-stack.md`
  - **Who reads:** All planning and implementation workers.
  - **Use:** Existing runtime, packages, commands, and configuration.
- `data-model.md`
  - **Who reads:** Workers touching task persistence.
  - **Use:** Existing SQLite entities, columns, and migration behavior.

No `migration_boundary.yaml` or `seams.yaml` is produced: this is an in-place feature enhancement, not a rewrite or partial migration.

### Unit: `task-manager-ui`

- **External trigger:** Browser page `GET /`, with task-list interactions.
- **Must read:**
  - `units/task-manager-ui/behavior.yaml` — user-visible branches, side effects, and error display.
  - `units/task-manager-ui/bindings.yaml` — page delivery and DOM bindings.
  - `units/task-manager-ui/unit_decomposition.yaml` — candidate splits only; `commit: false`.
- **Relevant global rows:** `unit_graph.yaml` dependency to `task-manager-api`; `wire_contracts.yaml` through that API dependency.
- **Before DONE report:** Artifacts read, preserved user-visible branches, unresolved behaviors, and Playwright evidence.

### Unit: `task-manager-api`

- **External trigger:** HTTP endpoints under `/api/tasks`.
- **Must read:**
  - `units/task-manager-api/behavior.yaml` — validation, writes, response branches, and error paths.
  - `units/task-manager-api/bindings.yaml` — Express wiring and runtime configuration.
  - `units/task-manager-api/unit_decomposition.yaml` — candidate splits only; `commit: false`.
- **Relevant global rows:** `wire_contracts.yaml` rows where `unit: task-manager-api`; `data-model.md` for persisted task state.
- **Before DONE report:** Artifacts read, preserved API contracts, unresolved/deferred behavior, and test/build/runtime evidence.
