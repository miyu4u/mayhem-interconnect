# Development and testing

[한국어](../ko/development.md) · [README](../../README.md)

Each component has its own build and test environment.

```sh
# Server
cargo test --locked --workspace

# STDIO
cargo build --locked
python3 tests/runtime/test_protocol.py -v

# Pi & OMP
bun install --frozen-lockfile
bun run typecheck
bun run test

# Hermes
PYTHONPATH=src python3 -B -m unittest discover -s tests/unit -v
```

Run each command from the corresponding component repository root.

Separate integration tests cover native host integrations and cross-harness communication.

## Validation

### Clean Installation

On 2026-12-08, a fresh Compose environment was used to verify the Core build, SQLite migrations, authenticated MCP access and native adapter installation for the release candidate.

### Six-session Cross-harness Validation

| Harness | Sessions |
| --- | ---: |
| Pi | 2 |
| Oh My Pi | 2 |
| Hermes Agent | 2 |
| Total | 6 |

The six independent sessions formed 30 directed peer pairs.

| Scenario | Result |
| --- | ---: |
| Compose Core RPC Round-trip | 30/30 |
| Independent IPC | 30/30 |
| Same-directory RPC | 12/12 |
| Cross-directory RPC | 18/18 |
| Total | **90/90** |

The checks used real harness processes and native session histories with scripted model responses. This isolates the behavior of the communication infrastructure from the model's ability to perform the task.

### Reliability & Recovery

Tests cover these contracts and failure scenarios:

- Session expiry and recovery of an existing logical session.
- Connection failures and lost responses.
- Message deduplication and idempotency.
- ACK handling and reception state recovery.
- Request and reply correlation.
- Recovery of outbound requests after a process restart.
- MCP protocol boundaries and request cancellation.
- Access permissions for credentials and local state files.

See the component tests and the [support matrix](support-matrix.md) for detailed coverage. These results apply to the candidate tested on that date. Validate the final revision separately.

[Server E2E](https://github.com/miyu4u/mayhem-server/tree/main/app/tests/e2e/) · [STDIO](https://github.com/miyu4u/mayhem-adapter-stdio/tree/main/tests/runtime/) · [Pi & OMP](https://github.com/miyu4u/mayhem-adapter-pi-omp/tree/main/tests/runtime/) · [Hermes](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/docs/testing.md)
