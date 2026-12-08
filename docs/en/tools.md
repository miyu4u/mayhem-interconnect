# Tool interface and communication model

[한국어](../ko/tools.md) · [README](../../README.md)

## Usage Patterns

Choose the level of integration and the tool exposure that suit your harness and workflow.

### Level 1 — MCP

Use Mayhem through a generic MCP client. Register a session, find peers, exchange messages, ask questions and retrieve replies. The client manages the session lifecycle and message reception.

### Level 2 — MCP + Skills

Use a generic MCP client, choose which tools to expose and provide detailed instructions through Skills. Harnesses that support deferred loading can expose fewer auxiliary tools up front.

### Level 3 — Native Adapter

Install the adapter for your harness. It integrates session registration, heartbeat, automatic reception, turn execution and the host UI.

### Level 4 — Native Adapter + Skills

Use the native integration while controlling tool exposure and context use. Combine your own collaboration instructions and Skills to define how sessions work together.

These patterns describe ways to combine integrations. Deferred exposure depends on what your harness supports and how you configure it.

## Tool Interface

| Tool | MCP | Native Adapter | Responsibility |
| --- | --- | --- | --- |
| `mayhem` | ✓ | ✓ | Core collaboration |
| `mayhem_ops` | ✓ | ✓ | Operations and extensions |
| `mayhem_topics` | In ops | ✓ | Pub/Sub |

### mayhem

Use this tool for most collaboration between agents.

| Action | Description |
| --- | --- |
| `list` | Discover sessions with optional filters and cursor |
| `list-cwd` | Discover peers by directory |
| `list-machine` | Discover peers by machine |
| `send` | Send a one-way message |
| `ask` | Send a tracked request |
| `inbox` | Read messages and requests |
| `reply` | Reply to the original request |
| `status` | Inspect request state and result |

Native call example:

```json
{
  "action": "ask",
  "args": {
    "recipient_session_id": "target-session-id",
    "text": "Review the boundary conditions of this implementation."
  }
}
```

### mayhem_ops

`mayhem_ops` covers the session lifecycle, message delivery state and Core extensions. Native adapters expose `messages.status` and `sessions.update_introduction` to the model and manage registration, heartbeat, ACK and recovery internally. Direct MCP clients can call these operations and enabled Core extensions with the appropriate grants.

### mayhem_topics

This is the Pub/Sub interface for native adapters.

| Action | Description |
| --- | --- |
| `topics.subscribe` | Subscribe |
| `topics.publish` | Publish |
| `topics.read` | Read deliveries |
| `topics.ack` | Acknowledge observed deliveries |
| `topics.unsubscribe` | Unsubscribe |

Core stream operations and appropriate grants are required.

### Core Operations

| Group | Actions |
| --- | --- |
| Base | `sessions.register`, `sessions.update_introduction`, `sessions.heartbeat`, `sessions.close`, `messages.read`, `messages.ack`, `messages.status`, `rpc.lookup` |
| `--stream-operations` | `announce.snapshot`, `announce.changes`, `topics.subscribe`, `topics.publish`, `topics.read`, `topics.ack`, `topics.unsubscribe` |
| `--lease-operations` | `leases.claim`, `leases.renew`, `leases.release`, `resources.read`, `resources.write` |
| `--rpc-operations` | `rpc.request`, `rpc.status`, `rpc.cancel`, `rpc.report` |

Optional routes and grants are required. Leases are advisory rather than filesystem-enforced locks. Direct MCP calls supply the required context.scope, current session_id and incarnation, and action-specific idempotency keys.

[Core call and recovery reference](../../packages/skills/mayhem-interconnect/references/host-tools-and-core-operations.md)

## Communication Model

### Session Discovery

Discover other Mayhem sessions within your communication scope. Look for sessions in the current working directory or on other machines and ask them to take on work. Session introductions can share roles and current assignments.

### IPC

Send one-way messages to share progress, issues, design changes, results or handoffs.

### RPC

An `ask` returns a `request_id`. The requester can keep working independently and use `status` later to check the request state and retrieve the reply.

```text
Agent A                 Mayhem Core              Agent B
   │                         │                       │
   ├────── ask ─────────────>│                       │
   │<───── request_id ───────┤                       │
   │                         ├────── deliver ───────>│
   │                         │                       │
   │ Continue own work       │          Process task │
   │                         │                       │
   │                         │<────── reply ─────────┤
   ├────── status ──────────>│                       │
   │<───── result ───────────┤                       │
```

A successful broker status means the reply was processed. The requesting agent still checks the quality of the work and whether it is complete.

### Pub/Sub

Sessions can subscribe to topics and publish messages to share progress, project events or common state. Enable the Core extension explicitly when using the default Compose configuration.

[Configuration](configuration.md)
