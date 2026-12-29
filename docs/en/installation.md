# Installation and getting started

[한국어](../ko/installation.md) · [README](../../README.md)

## Product checkout

Once the v0.1.0 tag is published, obtain all compatible components together:

```sh
git clone --recurse-submodules --branch v0.1.0 https://github.com/miyu4u/mayhem-interconnect.git mayhem-interconnect
cd mayhem-interconnect
export MAYHEM_ROOT="$PWD"
```

To use a release candidate, check out its revision and run `git submodule update --init --recursive`. GitHub's automatically generated source ZIP and TAR archives omit submodule contents.

## mayhem-server

Docker Compose is the recommended setup.

Install Git, Docker, Docker Compose v2 or newer, Python 3 and curl. The container build also requires BuildKit and Buildx.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"

python3 scripts/init-local-compose.py

docker compose \
  --env-file .mayhem-local/compose.env \
  -f Compose.yaml up -d --wait

curl -fsS http://127.0.0.1:3000/ready
```

> Initialization builds the Core image, applies SQLite migrations and generates credentials for the default workspace and profile.

| Item | Default configuration |
| --- | --- |
| MCP Endpoint | `http://127.0.0.1:3000/mcp` |
| Workspace | `local` |
| Profile | `default` |
| Bearer Token File | `.mayhem-local/local.bearer` |
| Database | SQLite |

Compose publishes Core's HTTP port on all IPv4 interfaces by default. For remote connections, configure network access controls and a TLS reverse proxy.

You can also build Core locally. Run the following from `packages/mayhem-server/`:

```sh
cargo build --locked --release \
  -p mayhem-core \
  -p mayhem-migrations
```

Running Core directly requires Rust/Cargo 1.99 or newer. Prepare the database URL and server credential configuration, apply the migrations and start Core. Stop the Compose instance of Core before reusing its database.

See the [Mayhem Server README](https://github.com/miyu4u/mayhem-server/blob/main/README.md) for the migration and startup commands.

## mayhem-adapter-pi-omp

Install Pi or Oh My Pi. Source installation and local bundle builds also require Bun.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"

bun install --frozen-lockfile

export ADAPTER_DIR="$PWD"

export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local
export MAYHEM_PROFILE=default
```

Launch from your working directory:

```sh
pi -e "$ADAPTER_DIR/src/main.ts"

# or

omp -e "$ADAPTER_DIR/src/main.ts"
```

You can also build a local bundle that runs independently of the checkout:

```sh
cd "$ADAPTER_DIR"
RELEASE_DIR="$HOME/.local/share/mayhem/pi-omp-0.1.0"

mkdir -p "${RELEASE_DIR%/*}"

bun scripts/build-local-bundle.ts \
  "$RELEASE_DIR" \
  "$MAYHEM_BEARER_TOKEN_FILE"
```

From your working directory, run:

```sh
pi -e "$RELEASE_DIR/bootstrap.mjs"

# or

omp -e "$RELEASE_DIR/bootstrap.mjs"
```

You can also configure your harness to load the extension automatically. See the [Pi & OMP adapter README](https://github.com/miyu4u/mayhem-adapter-pi-omp/blob/main/README.md).

## mayhem-adapter-hermes

Add the plugin to an existing Hermes Agent profile.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-hermes"

export HERMES_HOME="$HOME/.hermes"

mkdir -p "$HERMES_HOME/plugins"

cp -R src/mayhem_interconnect_adapter_hermes \
  "$HERMES_HOME/plugins/mayhem"
```

The copy command is for a fresh installation. For updates, follow the adapter guide.

Merge `example/hermes-profile.yaml` into the selected profile's `config.yaml`:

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
        introduction: "I coordinate development sessions."
        auto_receive: true
        start_turn: true

platform_toolsets:
  cli: [mayhem]
```

Keep the existing plugin and toolset lists and add the Mayhem entries. Start Hermes with that profile.

See the [Hermes adapter README](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.md).

## mayhem-adapter-stdio

Use the STDIO adapter if your MCP client requires a STDIO server or lacks direct Streamable HTTP support. Build it on Unix with Rust and Cargo 1.99 or newer.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-stdio"
cargo build --locked --release
```

Configure your MCP client (example for clients supporting `mcpServers`):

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

The build produces `target/release/mayhem-adapter-stdio` by default. See the [STDIO adapter README](https://github.com/miyu4u/mayhem-adapter-stdio/blob/main/README.md).

## Connect your agents

Start at least two agent sessions that share a Mayhem workspace and profile. Ask one session:

> Find the other agent sessions connected to Mayhem. Ask one what it is working on, retrieve the reply, and tell me what it said.

Or start a few more sessions and try:

> Divide the roles among the connected agents and work together to finish this project.

See what happens.

If you use Colima or a separate Docker setup, run `docker compose version` and `docker buildx version` to check that Compose and Buildx are available in the same Docker context.

## Update and shutdown

Back up the state directory, stop Core and update to a compatible release. Identify the actual project name and state path before stopping any older stack and preserve its data.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down --remove-orphans
```

The database and credentials remain in the state directory. Rerun initialization to migrate while retaining credentials. Use distinct project names, ports and state paths for multiple stacks.

[Configuration](configuration.md) · [Two-session Quick Start](quickstart.md)
