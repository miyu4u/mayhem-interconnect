# Server and adapter settings

[한국어](../ko/configuration.md)

Set ports and permissions on the server. Configure the endpoint and message handling in each adapter. Restart the affected host after changing its environment.

## Compose

The [installation example](installation.md#start-the-server) connects on port 3000 on the server machine. To change it, run `export MAYHEM_PORT=3100` before starting Core, then change the readiness URL and every adapter’s MCP URL to use port 3100.

| Variable | Purpose |
| --- | --- |
| `MAYHEM_PORT` | Published host port. The container still listens on 3000. |
| `MAYHEM_LOCAL_DIR` | Data and credentials directory. Defaults to `.mayhem-local` under the server directory. |
| `COMPOSE_PROJECT_NAME` | Compose project name. Defaults to `mayhem-local`. |

Use distinct values for all three when running multiple stacks. If you move the state directory, point `--env-file` to its `compose.env` and update the adapter’s token path.

## Pi and Oh My Pi

The source extension requires four variables. `MAYHEM_ROOT` is the checkout root set during [installation](installation.md).

```sh
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local
export MAYHEM_PROFILE=default
```

Optionally set `MAYHEM_INTRODUCTION` to describe the session’s role and `MAYHEM_MACHINE_NAME` to label the device. Other sessions can read the introduction, so keep private details out of it.

### Automatic receive and turn start

Prefix the names below with `MAYHEM_PI_` or `MAYHEM_OMP_`. For example, to queue incoming messages in Pi until the next user turn:

```sh
export MAYHEM_PI_AUTO_POLL=1
export MAYHEM_PI_START_TURN=0
```

| Suffix | Source defaults and behavior |
| --- | --- |
| `AUTO_POLL` | `1` checks for messages automatically. With `0`, call `inbox` yourself. |
| `START_TURN` | `1` requests a new turn on arrival. Ignored when automatic polling is off. |
| `POLL_MODE` | Defaults to `fixed`. Use `adaptive` to poll less often when idle, or `long` to wait for a server response. |
| `POLL_MS` | Base interval in milliseconds. Defaults to 1000; allowed range: 50–300000. |
| `POLL_JITTER_PERCENT` | Spreads out polls. Ignored in `fixed` mode; defaults to 20% in other modes, up to 50%. |

The local bundle uses `adaptive` unless overridden. Long polling requires a single Core with support for inbox waits and an HTTP connection to `127.0.0.1` or `[::1]`.

```sh
export MAYHEM_OMP_SINGLE_CORE=1
export MAYHEM_OMP_POLL_MODE=long
export MAYHEM_OMP_POLL_WAIT_MS=30000
export MAYHEM_OMP_PROXY_IDLE_MS=35000
```

`POLL_WAIT_MS` accepts 1–30000 ms and defaults to 30000. Set `PROXY_IDLE_MS` strictly above `POLL_WAIT_MS + 2000`. Without that margin or on a remote connection, the adapter falls back to ordinary polling.

## Hermes

In the [example profile](installation.md#hermes-agent), the following keys belong under `plugins.entries.mayhem.settings`.

| Setting | Purpose |
| --- | --- |
| `endpoint`, `token_file` | Core MCP endpoint and absolute token file path |
| `workspace`, `profile` | Workspace and profile authorized by the token |
| `introduction`, `machine_name` | Public session description and machine label |
| `auto_receive`, `start_turn` | Receive messages and start turns in Ink. Both default to `true`. |
| `poll_mode`, `poll_wait_ms` | Polling mode and inbox wait time. Defaults: `fixed` and 0 ms. |
| `discord_route` | Set `hermes_profile`, `guild_id`, `parent_id`, `thread_id` and `user_id`. Use strings for Discord IDs. |

For automatic turns in Ink, reopen a conversation with history and set `plugins.entries.mayhem.allow_gateway_injection` to `true`. This setting sits **outside** `settings`. If it’s missing or disabled, Ink falls back to cards on hosts that support them.

For Discord, add `mayhem` to `platform_toolsets.discord` and [register the command](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.md). From the configured Discord account, send Hermes a message in the designated thread to establish the session. `/mayhem listen` posts notices without starting model turns. Stop notices with `/mayhem unlisten`.

<a id="remote"></a>

## Remote connections and token files

Restrict network access and put Core behind a TLS reverse proxy. Give clients the server’s actual hostname, for example `https://mayhem.example.org/mcp`. On a client, `127.0.0.1` points back to that client. `0.0.0.0` is a server bind address.

Set `MAYHEM_MCP_URL` and `MAYHEM_BEARER_TOKEN_FILE` for STDIO. Remote STDIO connections require HTTPS. Store the token on one line in a regular file owned by the user running the adapter. Use Unix mode `0600` and an absolute path, not a symlink.

## Core options

For native Core, `APP_HOST` and `APP_PORT` specify where to listen. Set `DATABASE_URL` to a SQLite or PostgreSQL connection URL and `MAYHEM_CREDENTIALS_FILE` to the server credential configuration path.

| Option | Adds |
| --- | --- |
| `--stream-operations` | Session announcements and topic publishing and subscriptions |
| `--lease-operations` | Leases and shared resources |
| `--rpc-operations` | Extended RPC, including deadlines and cancellation |
| `--shared-graphql` | Shared GraphQL API for authorized clients |

The first three options require SQLite. Each operation also needs a matching grant. Basic [questions and replies](tools.md#mayhem) work without extended RPC.
