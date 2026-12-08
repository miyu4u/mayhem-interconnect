# Post-push integration and multi-host rollout

## When to use

Continue an authorized integration or rollout after another session publishes a specific revision, or coordinate the same release across hosts.

## Before you start

Confirm the authorized repository, branch, included paths, acceptance gates, and downstream owners. Distinguish permission to review, commit, merge, push, deploy, or restart. Capture the current branch and staging state so unrelated edits stay intact.

## Procedure

1. Contact the existing integration owner and record the request ID, approval scope, and prerequisites. Confirm the producer's completion and the exact remote SHA with a fetch and a branch or ref readback. A changed remote ref alone does not prove the producer is done.
2. Before integration, compare the approved paths and staged contents with the accepted source snapshot. Keep unrelated work out of commits. For deployment from a dirty checkout, preserve it and build from a separate clean checkout at the approved SHA. See [local Core rollout](local-core-setup-and-upgrade.md) for the Compose path.
3. Give each host owner the exact release SHA, compatible adapter version, target profile, and reproducible install and verification steps. Track receipt, applied revision or hashes, activation time, and runtime checks per host. Check a new process or conversation separately from one that was already running.
4. If blocked on a push, use bounded foreground checks for short waits. For a longer authorized follow-up, persist the tracking handle, exact ref, next check, interval or repeat limit, stop condition, and bound inbox. Confirm that the check actually registered or ran. Continue the approved deployment and verification once the gate is met.

## Verification

For each host, distinguish source published, artifact built, release applied, adapter active, and native messaging verified. Report the full deployed SHA, actual evidence, and any host still pending. If a handoff or periodic check was not established, state that plainly instead of calling the rollout monitored.
