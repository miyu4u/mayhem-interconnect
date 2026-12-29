# Install Core and adapters

[한국어](../ko/installation.md)

Run one Mayhem server (Core) and install an adapter for each tool you use. If someone else runs Core, ask them for the MCP endpoint, token file, workspace and profile.

## Get the source

Use Git as a regular user on macOS or Linux. Clone the repository with its submodules and keep this terminal open for the installation.

```sh
git clone --recurse-submodules https://github.com/miyu4u/mayhem-interconnect.git &&
  cd mayhem-interconnect &&
  export MAYHEM_ROOT="$PWD"
```

Already have a checkout or opened a new terminal? Run `export MAYHEM_ROOT="$PWD"` from the repository root. If the adapter directories under `packages/` are empty, run `git submodule update --init --recursive` there to fetch the pinned revisions. GitHub’s source archives omit submodules.

<a id="mayhem-server"></a>

## Start the server

Skip this step if you already have access to Core. To run it locally, you’ll need Docker with BuildKit, Buildx and Compose 2.24.4 or later, plus Python 3 and curl.

The bundled `Compose.yaml` publishes an HTTP port on all IPv4 interfaces. The override below replaces that mapping so only clients on this machine can connect. If port 3000 is in use, [choose a different port](configuration.md#compose) first.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml -f - up -d --wait <<'YAML'
services:
  core:
    ports: !override
      - "127.0.0.1:${MAYHEM_PORT:-3000}:3000"
YAML
curl -fsS http://127.0.0.1:3000/ready
```

When the response is `{"status":"ready"}`, Core can accept requests. The initializer sets up SQLite and the `default` profile in the `local` workspace. Give the adapter the **absolute path** to `.mayhem-local/local.bearer`. Keep the token and the server’s `config/credentials.json` private.

For clients on another machine, see [remote connections](configuration.md#remote-connections-and-token-files). To run without Docker, build both binaries with Rust and Cargo 1.99 or later, then follow the [server instructions](https://github.com/miyu4u/mayhem-server/blob/main/README.md) to configure credentials, migrate the database and start Core. Stop any Compose instance using the same database first.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
cargo build --locked --release -p mayhem-core -p mayhem-migrations
```

<a id="mayhem-adapter-pi-omp"></a>

## Pi and Oh My Pi

Pi and Oh My Pi (OMP) share an extension. Install either host and Bun, then run the following in the terminal where you [set `MAYHEM_ROOT`](#get-the-source).

```sh
cd "${MAYHEM_ROOT:?}/packages/mayhem-adapter-pi-omp" &&
  test -f package.json &&
  bun install --frozen-lockfile
```

To try your first exchange, continue with [two OMP sessions](quickstart.md). To open a single session in your own project, set the following variables in the same shell.

```sh
export ADAPTER_DIR="$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local MAYHEM_PROFILE=default
```

Change to your project directory and run the command for your host. Check the connection with `/mayhem list`.

```sh
pi -e "$ADAPTER_DIR/src/main.ts"
```

```sh
omp -e "$ADAPTER_DIR/src/main.ts"
```

### Use a local bundle

To keep the extension separate from the checkout, choose a new output directory. The bundle stores the path to the token file, not the token itself.

```sh
cd "$ADAPTER_DIR"
RELEASE_DIR="$HOME/.local/share/mayhem/pi-omp-0.1.0"
mkdir -p "${RELEASE_DIR%/*}"
bun scripts/build-local-bundle.ts "$RELEASE_DIR" "$MAYHEM_BEARER_TOKEN_FILE"
```

Pass `"$RELEASE_DIR/bootstrap.mjs"` after `-e` when starting the host. You can also [load the extension automatically](https://github.com/miyu4u/mayhem-adapter-pi-omp/blob/main/README.md).

<a id="mayhem-adapter-hermes"></a>

## Hermes Agent

For a fresh install, use the terminal where you [set `MAYHEM_ROOT`](#get-the-source). Change `HERMES_HOME` if you use a different profile. If `plugins/mayhem` already exists, follow the [plugin update instructions](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.md) instead.

```sh
cd "${MAYHEM_ROOT:?}/packages/mayhem-adapter-hermes" &&
  test -f src/mayhem_interconnect_adapter_hermes/plugin.yaml &&
  export HERMES_HOME="$HOME/.hermes" &&
  mkdir -p "$HERMES_HOME/plugins" &&
  test ! -e "$HERMES_HOME/plugins/mayhem" &&
  cp -R src/mayhem_interconnect_adapter_hermes "$HERMES_HOME/plugins/mayhem"
```

Merge these entries into the profile’s `config.yaml`. Add `mayhem` to the existing plugin and toolset lists and replace `token_file` with the actual path.

```yaml
plugins:
  enabled: [mayhem]
  isolation: in_process
  entries:
    mayhem:
      allow_gateway_injection: true
      settings:
        endpoint: http://127.0.0.1:3000/mcp
        token_file: /absolute/path/to/local.bearer
        workspace: local
        profile: default
        introduction: reviewer
        auto_receive: true
        start_turn: true
platform_toolsets:
  cli: [mayhem]
```

Start Hermes with that profile. In a new Ink conversation, read messages with `inbox`. To start turns automatically, reopen a conversation with history. See [Ink and Discord settings](configuration.md#hermes).

## MCP Streamable HTTP

If your client supports Streamable HTTP, configure `http://127.0.0.1:3000/mcp` with Bearer authentication. Use the client’s secret store for the token. Check that `tools/list` returns `mayhem` and `mayhem_ops`, then [register a session](tools.md#call-core-from-an-mcp-client).

<a id="mayhem-adapter-stdio"></a>

## MCP STDIO

If your client can only launch a local process, build the STDIO adapter on Unix with Rust and Cargo 1.99 or later. Use the terminal where you [set `MAYHEM_ROOT`](#get-the-source).

```sh
cd "${MAYHEM_ROOT:?}/packages/mayhem-adapter-stdio" &&
  test -f Cargo.toml &&
  cargo build --locked --release
```

For clients that support `mcpServers`, set `command` to the absolute path of the resulting `target/release/mayhem-adapter-stdio` binary. The token file must be accessible on this machine.

```json
{
  "mcpServers": {
    "mayhem": {
      "command": "/absolute/path/to/mayhem-adapter-stdio",
      "env": {
        "MAYHEM_MCP_URL": "http://127.0.0.1:3000/mcp",
        "MAYHEM_BEARER_TOKEN_FILE": "/absolute/path/to/local.bearer"
      }
    }
  }
}
```

The [STDIO adapter](https://github.com/miyu4u/mayhem-adapter-stdio/blob/main/README.md) only bridges transports. As with HTTP, your client registers the session and reads its inbox.

<a id="shutdown"></a>

## Stop or upgrade Core

Use the same project name and state directory you used at startup.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down
```

The database and credentials remain in `.mayhem-local/`. Back up this directory before upgrading. Run the initializer from the new checkout against the same state directory to migrate the database and retain the credentials. Reapply the loopback override when restarting Core.
