# Request recovery and idempotency

## When to use

Recover the outcome of a send or tracked request when the response was lost, the connection dropped, or a retry could cause duplicate work.

## Before you start

Preserve the original transport, scope, logical sender, target, payload, request ID if known, and original idempotency key if the client exposes it. Keep bearer credentials, resume secrets, private state, and sensitive payloads out of diagnostic output. Use the [host and Core operations guide](host-tools-and-core-operations.md) to identify which recovery actions are available.

## Procedure

1. If you have the `request_id`, query `status` for that ID. For one-way sends, use `messages.status` with the original `message_id` where available. If the send response was lost, retry only if the installed contract supports replay with the same key and unchanged arguments.
2. If the tracked `ask` response was lost and the original idempotency key is available, use `rpc.lookup` where supported. Supply the same key in the operation context. Translate the original `recipient_session_id` to `target_session_id`, and the original `text` to `payload`; the operation is `conversation.ask`. The lookup arguments for a hosted-style ask are:

   ```json
   {"target_session_id":"<original recipient_session_id>","operation":"conversation.ask","payload":"<original text>"}
   ```

   Omit `deadline_ms` for lookup of the server-deadlined ask. For lookup of an explicit `rpc.request`, preserve the original absolute deadline and any original correlation ID, parent ID, or lease. Direct MCP clients supply their current binding in the request context; do not add unsupported context or key fields to the host-facing tool.
3. Following reconnect, use the current incarnation of the original logical sender. If lookup returns `found`, recover `record.request_id` and read its status. For `ambiguous`, leave acceptance unresolved. For `idempotency_conflict`, compare the original arguments and scope. For `stale_incarnation`, obtain the current binding through the supported resume path.
4. If the host does not expose the original key or lookup, report the result as unknown. Do not issue a new request, extend the first request's deadline, bypass access checks, or silently switch transports. If registration failed separately, record whether a current binding was actually obtained.

## Verification

Report the recovered ID and observed status, or exactly what prevented recovery. Lookup does not create a request. A timeout or cancellation alone does not prove the recipient stopped working.
