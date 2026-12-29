# Server and adapter configuration

[한국어](../ko/configuration.md) · [README](../../README.md)

## Server

| Setting | Description |
| --- | --- |
| `APP_HOST` | Native bind address |
| `APP_PORT` | Core listen port |
| `DATABASE_URL` | SQLite or PostgreSQL connection URL |
| `MAYHEM_CREDENTIALS_FILE` | Server credential configuration |
| `MAYHEM_PORT` | Compose host port |
| `MAYHEM_LOCAL_DIR` | Compose data and credentials directory |
| `COMPOSE_PROJECT_NAME` | Compose project |

Enable extended operations with these Core command-line options:

| Core option | Capability |
| --- | --- |
| `--stream-operations` | Announce and Pub/Sub |
| `--lease-operations` | Lease and shared resources |
| `--rpc-operations` | Extended RPC |
| `--shared-graphql` | Authorized shared GraphQL API |

Stream, lease and extended RPC operations require SQLite and corresponding grants.

## Common Adapter Configuration

| Setting | Description |
| --- | --- |
| `MAYHEM_MCP_URL` | Core MCP endpoint |
| `MAYHEM_BEARER_TOKEN_FILE` | Absolute token file path |
| `MAYHEM_WORKSPACE` | Workspace |
| `MAYHEM_PROFILE` | Profile |
| `MAYHEM_INTRODUCTION` | Public introduction |
| `MAYHEM_MACHINE_NAME` | Machine label |

The workspace and profile define the logical scope for communication. Core credentials and grants determine access.

## Pi & OMP

Use prefix `MAYHEM_PI_` or `MAYHEM_OMP_`.

| Suffix | Source default | Effect |
| --- | --- | --- |
| `AUTO_POLL` | `1` | Automatic reception |
| `START_TURN` | `1` | Start a turn on reception |
| `POLL_MODE` | `fixed` | Polling mode |
| `POLL_MS` | `1000` | Poll interval (ms) |
| `POLL_JITTER_PERCENT` | Mode-dependent | Polling spread |

The local bundle defaults to adaptive polling. To receive without immediately starting a turn:

```sh
export MAYHEM_PI_AUTO_POLL=1
export MAYHEM_PI_START_TURN=0
```

## Hermes

Set `plugins.entries.mayhem.settings`.

| Setting | Description |
| --- | --- |
| `endpoint` | Core MCP endpoint |
| `token_file` | Token file path |
| `workspace` | Workspace |
| `profile` | Profile |
| `introduction` | Session introduction |
| `machine_name` | Machine name |
| `auto_receive` | Automatic reception |
| `start_turn` | Automatic turn start |
| `poll_mode` | Polling mode |
| `poll_wait_ms` | Inbox wait budget |
| `discord_route` | Discord route |

Hermes automatic turns also depend on the host's `allow_gateway_injection` setting.

See the adapter guide for Discord integration, tool exposure and reception settings.

## STDIO

Set `MAYHEM_MCP_URL` and `MAYHEM_BEARER_TOKEN_FILE`. The Unix token file must be a regular file owned by the executing user, mode 0600, with an absolute path and no symlink.

## Additional Settings

Pi and OMP long polling requires `SINGLE_CORE=1` and `POLL_MODE=long` with the appropriate host prefix. Set `PROXY_IDLE_MS > POLL_WAIT_MS + 2000` using the same prefix.

The default wait is 30000 ms. Long polling requires HTTP loopback and Core support.

The Hermes Discord command `/mayhem listen` posts notices without starting a model turn.

Deferred tool exposure follows the harness settings.

[Pi & OMP](https://github.com/miyu4u/mayhem-adapter-pi-omp/blob/main/README.md) · [Hermes](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.md) · [Installation](installation.md)
