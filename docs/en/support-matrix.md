# Compare integrations

[한국어](../ko/support-matrix.md)

Choose an integration based on how your tool receives messages and whether it can start a model turn on arrival.

## Delivery and installation

All sessions need access to the same Core. If you don’t have a server yet, [set up Core](installation.md) first. Otherwise, select your tool below for installation instructions.

| Tool | What happens on arrival |
| --- | --- |
| [Pi](installation.md#pi-and-oh-my-pi) | The extension polls automatically. Start a turn immediately or queue the message until the next prompt. |
| [Oh My Pi](installation.md#pi-and-oh-my-pi) | Uses the same extension as Pi. The [two-session example](quickstart.md) shows both policies. |
| [Hermes Ink](installation.md#hermes-agent) | Reopened conversations with history can start turns or display cards. Read the inbox manually in a new conversation. |
| [Hermes Discord](installation.md#hermes-agent) | `/mayhem listen` posts notices in the configured thread without starting model turns. |
| [MCP Streamable HTTP](installation.md#mcp-streamable-http) | The client connects directly to Core, manages the session and reads the inbox. |
| [MCP STDIO](installation.md#mcp-stdio) | A local process relays calls over HTTP. The client controls reception and turns. |

[Configure automatic reception and turn start](configuration.md) separately. If you connect without a native adapter, start with [MCP registration](tools.md#call-core-from-an-mcp-client).

## Tested versions

These checks ran on macOS arm64 for the v0.1.0 candidate. The versions describe the test environment, not minimum requirements or results for later releases.

| Environment | Coverage |
| --- | --- |
| Compose 5.7.0, Python 3.15.2, Linux arm64 container, Rust 1.99 | SQLite initialization, migrations, `/health`, `/ready` and authenticated MCP tool discovery |
| Native Core, Rust/Cargo 1.100.1 | Workspace tests and Core integration tests with SQLite |
| OMP 19.4.8, Bun 1.4.6 | Frozen install, type checking, adapter tests and an automatic two-session request and reply |
| Pi 1.8.0, Bun 1.4.6 | First-turn delivery, host reception policy and recovery after a lost ACK |
| Hermes 0.23.6, Python 3.14.9 | OMP round trip, recovery after expiry and local Discord admission tests. No public guild round trip |
| STDIO, Rust/Cargo 1.100.1, Python 3.15.2 | Tool discovery, HTTP/STDIO round trip, cancellation and Core staying up after adapter shutdown |

The [Hermes adapter](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.md) pinned on `main` declares 0.23.5 as its minimum and reports plugin and Discord integration tests with Hermes 1.0.7.

Core also supports PostgreSQL. The local walkthrough uses SQLite, which is required for topics, leases and extended RPC. [Run the component tests](development.md).
