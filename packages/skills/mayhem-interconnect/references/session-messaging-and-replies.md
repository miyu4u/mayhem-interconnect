# Session messaging and replies

## When to use

Find an independent session, send a one-way handoff, or ask a question and use the reply in your own work.

## Before you start

Confirm that both sessions use the intended Mayhem workspace and profile. Inspect the host's exposed actions and argument schema. Identify the work that can proceed while a reply is pending.

## Procedure

1. Find the peer with `list-cwd` for the current directory, `list` for the wider scope, or `list-machine` when a machine is known and the host offers that action. Keep the filters unchanged when following `next_cursor`. Confirm the full `session_id` against the introduction, working directory, and assignment; ask for clarification if those signals disagree.
2. Send a concise purpose, relevant context, expected result, and any constraints. Use `send` for a handoff that needs no tracked reply. For a decision that affects the work, use `ask` with `recipient_session_id` and `text` and save the returned `request_id`.
3. Continue independent work. Check `status` with the original `request_id` and use the actual `status.result` in the draft or decision. A hosted `ask` has a server-set five-minute deadline, not a caller-supplied `deadline_ms`.
4. On the recipient side, use the host's automatic delivery or read `inbox`. For a `conversation.ask` item with a nested envelope, take the request ID from `payload.request_id` and the question from `payload.payload`. Send `reply` with the original `request_id` and a concise result, open question, or blocker. Do not invent a request ID for a one-way message.

## Verification

Record the full recipient ID, request ID when applicable, reply status, and the artifact or decision that used the reply. Broker acceptance, recipient delivery, context admission, a model turn, and completed work are distinct observations. If no reply arrives within the available wait, report the provisional result and unresolved dependency. If acceptance itself is uncertain, follow [request recovery](request-recovery-and-idempotency.md).
