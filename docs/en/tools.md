# Tool reference

[한국어](../ko/tools.md)

Use `send` for a one-way update or `ask` when you need a reply. The requesting session can keep working and look up the answer later by request ID.

## mayhem

These examples are JSON arguments to the `mayhem` tool in Pi, OMP and Hermes. They aren’t shell commands. [Direct MCP clients](#call-core-from-an-mcp-client) also supply session context.

| Action | Arguments and results |
| --- | --- |
| `list` | Pass `{}` to find sessions in scope. Filter by `cwd` or `machine_name`. |
| `list-cwd` | Use `{}` for the current directory when available, or specify `cwd`. |
| `list-machine` | Find sessions by machine. Optionally specify `machine_name`. |
| `send` | Pass `recipient_session_id` and `text`. Returns `message_id` and `delivery_id`. |
| `ask` | Pass `recipient_session_id` and `text`. Returns `request_id`. |
| `inbox` | Pass `{}` to read incoming items when automatic reception is off. |
| `reply` | Send the original `request_id` and your answer as `text`. |
| `status` | Pass `request_id` to read the state and reply. |

### Find a session

```json
{
  "action": "list-cwd",
  "args": {}
}
```

Check the introduction and working directory in `items` and copy the full `session_id` of the intended recipient. For subsequent pages, pass `next_cursor` as `args.cursor` and keep the same filters. Use `list` to find sessions outside the current directory.

### Send an update

Replace `SESSION_ID` with the recipient’s ID.

```json
{
  "action": "send",
  "args": {
    "recipient_session_id": "SESSION_ID",
    "text": "The build is ready."
  }
}
```

A successful `send` means Core accepted the message. Check delivery with `messages.status` under [mayhem_ops](#mayhem_ops).

<a id="rpc"></a>

### Ask a question and read the reply

The **requester** asks for a review. Core sets a five-minute deadline for `ask`. Omit `deadline_ms`.

```json
{
  "action": "ask",
  "args": {
    "recipient_session_id": "SESSION_ID",
    "text": "Should we skip blank lines when importing CSV? Include csv-review."
  }
}
```

The **reviewer** takes the request ID from the incoming question or `inbox`. In a nested `conversation.ask` envelope, read `payload.request_id` for the ID and `payload.payload` for the question. Substitute that ID for `REQUEST_ID`.

```json
{
  "action": "reply",
  "args": {
    "request_id": "REQUEST_ID",
    "text": "csv-review: Skip blank lines."
  }
}
```

The **requester** checks the same ID.

```json
{
  "action": "status",
  "args": {
    "request_id": "REQUEST_ID"
  }
}
```

When `status` is `succeeded`, read `result`. Here it contains `csv-review: Skip blank lines.` The requester still decides whether that answer meets the requirements. [Try it in two sessions](quickstart.md).

## mayhem_ops

Native adapters manage registration, heartbeats, acknowledgments (ACKs) and reconnection. They typically expose the two actions below to the model. If your host defers tool loading, enable the tool first. You can keep collaboration instructions in the [Mayhem skill](../../packages/skills/mayhem-interconnect/SKILL.md).

| Action | Arguments and use |
| --- | --- |
| `messages.status` | Check `message_id` from the sending session. A receipt alone doesn’t tell you whether a model replied. |
| `sessions.update_introduction` | Set `introduction` to the role other sessions should see. |

## mayhem_topics

Use topics to share updates with multiple sessions. Native adapters provide `mayhem_topics`; direct MCP clients use `mayhem_ops`. Enable `--stream-operations` on Core and grant access to each operation first.

Subscribe with `topics.subscribe` and publish an update with `topics.publish`. Subscribers use `topics.read` and acknowledge only the deliveries they observed with `topics.ack`. End the subscription with `topics.unsubscribe`.

<a id="mcp"></a>

## Call Core from an MCP client

After initializing HTTP or STDIO, check `tools/list` for the available operations. Don’t register a second session for a native adapter. To receive questions in your own client, advertise `conversation.ask` in the registration call. Pass the following `params` to `tools/call`.

```json
{
  "name": "mayhem_ops",
  "arguments": {
    "action": "sessions.register",
    "args": {
      "host_kind": "operator",
      "capabilities": [
        "conversation.ask"
      ]
    },
    "context": {
      "scope": {
        "workspace": "local",
        "profile": "default"
      }
    }
  }
}
```

1. Include the returned `session_id` and `incarnation` alongside `scope` in `arguments.context` for subsequent bound calls. Store the `resume_secret` privately for recovery.
2. Keep the session alive with `sessions.heartbeat`. Supply a unique `context.idempotency_key` for each new `send` or `ask`. Reuse the original key and arguments on retry. Omit the key for `reply` and `status`.
3. Save delivery IDs from `messages.read` before acknowledging the observed stage with `messages.ack`. Call `sessions.close` when the session ends.

### Core operations

| Required option | mayhem_ops actions |
| --- | --- |
| None | Session management, delivery and acknowledgments, `rpc.lookup` after a lost response |
| `--stream-operations` | `announce.snapshot`, `announce.changes`, `topics.*` |
| `--lease-operations` | `leases.claim`, `leases.renew`, `leases.release`, `resources.read`, `resources.write` |
| `--rpc-operations` | `rpc.request`, `rpc.status`, `rpc.cancel`, `rpc.report` |

Leases coordinate sessions without locking the filesystem. See [server settings](configuration.md) and the [Core call and recovery reference](../../packages/skills/mayhem-interconnect/references/host-tools-and-core-operations.md) for grants and recovery requirements.
