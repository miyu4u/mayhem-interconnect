# Session introductions and progress tracking

## When to use

Make peer sessions distinguishable during discovery or track progress across assignments, interruptions, and periodic checks.

## Before you start

Identify the owner, exact session, and original request. Keep private IDs and credentials out of public introductions. Use introductions as descriptive labels and full session IDs as tracking keys.

## Procedure

1. At an assignment or phase change, ask the session owner to update its public introduction, such as `PAY-12 / reviewer / checking fixtures`. Use the installed host's supported action; some hosts expose `sessions.update_introduction` through `mayhem_ops`.
2. Read discovery metadata after the update. Record the observed introduction separately from whether the update was accepted. Treat `online` and `idle` as host presence at a point in time, not task status.
3. Track the assignment, full session and request IDs, last observed state and time, artifact path, blockers, next check, and stop condition. Record exact values from evidence; do not expand a short SHA by guessing. Where a gate needs the full SHA, resolve it from the relevant checkout or remote ref.
4. For recurring coordination, read the same inbox and preserve its cursor where the host exposes one. Record pending deliveries and follow-ups before handing off or stopping. Track a scheduler's session and inbox separately from the original coordinator's identity. If polling continues after the current turn, verify an actual resume route and its bound inbox.

## Verification

Verify that discovery shows the intended introduction, that progress can be traced to the owner's reply or artifact, and that any periodic check has an observed run or registration receipt. Report the latest status, source, time, and next action or stop condition.
