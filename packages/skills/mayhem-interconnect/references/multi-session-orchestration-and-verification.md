# Multi-session orchestration and verification

## When to use

Coordinate work with multiple sessions or verify a result that depends on delegated implementation, integration, or independent acceptance checks.

## Before you start

Define the overall acceptance gate and identify the owner of each output, including shared files. If assigned an orchestrator-only role, keep implementation and product test execution with the designated workers. Specify allowed workspaces, runtime priorities, and boundaries for private data.

## Procedure

1. Give each worker an independent deliverable, owned files, interface contract, required evidence, dependencies, and stop conditions. Assign one writer to each shared router, schema, or progress ledger. Have other workers pass exact patches or review notes to that owner.
2. Record the full recipient session ID, request ID and idempotency key when available, work boundary, and expected artifact as soon as a request is accepted. If a worker delegates, distinguish the native child handle from any observed Mayhem identity. Mark a missing receipt as unresolved instead of assuming assignment or execution.
3. Review evidence in order: assignment accepted, work started or delegated, artifact produced, then integration and verification. Require shareable artifact paths and reproduction steps. Report new outputs, failures, resolved blockers, and ownership changes instead of repeating inbox summaries.
4. Match evidence to its scope: fixture versus live daemon, browser versus host runtime, and isolated workspace versus integrated checkout. For browser checks, record the actual assertion result, viewport or client context where relevant, revision, and screenshot if useful. Use isolated fixtures rather than production credentials or data.
5. For integration, tie results to the tested source revision or working-tree manifest, built artifact hash, and served asset hash where relevant. Reuse evidence only for the same revision and scope. Inspect structured results directly when reconciling counts, and run narrow follow-up checks for affected surfaces at the integrated checkpoint.

## Verification

Classify each claimed result as assignment observed, execution observed, or integrated verification complete. Link each acceptance gate to the actual sanitized artifact, assertion result, and remaining gap. A topic-specific fixture, screenshot, successful dispatch, synthetic principal, or delivery receipt verifies only the boundary it exercises.
