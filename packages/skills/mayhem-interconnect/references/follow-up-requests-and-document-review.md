# Follow-up requests and document review

## When to use

Extend an existing assignment, or divide a comparison and a plan between an editor and a read-only reviewer.

## Before you start

Read the previous request and ownership record. Identify the original owner by full `session_id`; a new session appearing in discovery does not change ownership. Distinguish permission to write the requested documents from permission to edit product code, change settings, commit, or push.

## Procedure

1. Give the existing owner the new scope, how it relates to the original request, exact file paths, and acceptance criteria. Store both request IDs and their relationship in the work record. If ownership has genuinely changed, record who accepted it before reassigning work.
2. For a comparison plus implementation plan, name a single writer for the documents and an independent reviewer with read-only scope. Ask the reviewer to compare actual source, tests, and documentation and distinguish absent implementation, partial implementation, missing verification, and host-specific constraints.
3. Give each target feature a stable ID and a measurable acceptance criterion. In the plan, map that ID to priority, dependencies, change boundaries, deliverables, verification, and the gate for completion. Separate current behavior, target behavior, and proposed implementation.
4. Confirm attachment paths through read-only repository inspection. Where a path or revision is ambiguous, resolve it before incorporating the evidence.

## Verification

Check that each feature ID has evidence and a corresponding plan entry, that review findings were resolved or recorded, and that the tracked reply points to the actual documents. Report research and plan completion separately from product implementation or test completion.
