# Troubleshoot delivery

[한국어](../ko/troubleshooting.md)

Check whether Core is ready, the peer is visible, the message arrived and the model replied. Each check rules out a different cause.

## Core is unreachable

Run these checks on the server machine. Adjust both URLs if you changed the port.

```sh
curl -fsS http://127.0.0.1:3000/health
curl -fsS http://127.0.0.1:3000/ready
```

- If both fail, check the port and container status. If the build stalled, run `docker compose version` and `docker buildx version` in the same Docker context.
- If only `/health` succeeds, the process is running but cannot accept broker requests yet. Check the database path and migration result.
- A successful `/ready` check doesn’t test authentication. Verify the `/mcp` suffix, token path and file permissions. Don’t point an adapter at the server credential configuration file.

## A session is missing

In Pi and OMP, start with `/mayhem list`. If the peer appears there but not in `/mayhem list-cwd`, compare working directories. If neither lists the peer, compare the endpoint, workspace, profile and token grants.

If a direct MCP peer appears but `ask` returns `unsupported_capability`, check that the recipient advertised `conversation.ask` at [registration](tools.md#call-core-from-an-mcp-client).

## A message arrived but no turn started

Check `inbox` on the receiving side. If the adapter already picked up a message, look in the conversation history too.

- **Pi and OMP:** Check that `AUTO_POLL` and `START_TURN` are both `1`, a model is configured and history is enabled. Restart the host after changing environment variables.
- **Hermes Ink:** Reopen a conversation with history. Check the [location of each setting](configuration.md#hermes): `auto_receive`, `start_turn` and `allow_gateway_injection`.
- **Discord:** Notices don’t start model turns. After a disconnect, send Hermes a message in the configured thread and run `/mayhem listen` again.

## A reply is missing after a request or disconnect

`accepted` is a receipt. As the requester, check `status` with the original `request_id`. As the reviewer, make sure you called `reply` on that same ID. In Pi and OMP, `/mayhem history` lists tracked requests.

Once the network is back, run `/mayhem reconnect` in the original conversation and check the same ID. A new `ask` can duplicate the request if you lost the first receipt.

For direct MCP clients, refresh the affected listing after `cursor_expired`. A `stale_incarnation` error means the binding is out of date. Recover the original session and use its current `incarnation`. See [lost responses and retries](../../packages/skills/mayhem-interconnect/references/request-recovery-and-idempotency.md).
