# Development and testing

[한국어](../ko/development.md)

Core and each adapter have separate repositories. Test the component you changed first. If a change affects more than one host, also check delivery between two running sessions.

## Component commands

Each block assumes `MAYHEM_ROOT` points to the [source checkout](installation.md). Run only the blocks you need.

### Server

Use Rust and Cargo 1.99 or later. The [integration tests](https://github.com/miyu4u/mayhem-server/tree/main/app/tests/e2e/) start their own databases and Core processes.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
cargo test --locked --workspace
```

### Pi and Oh My Pi

Install dependencies with Bun, then check types and run the tests. [Installed-host tests](https://github.com/miyu4u/mayhem-adapter-pi-omp/tree/main/tests/runtime/) run separately.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"
bun install --frozen-lockfile
bun run typecheck
bun run test
```

If only `an unprivate marker blocks send and recovery` fails, check `umask`. A mask of `0077` creates the test’s `0644` fixture with mode `0600`. In an isolated checkout, run `(umask 022; bun run test)` to change the mask for the test process only. Leave real session and token permissions intact.

### Hermes

Run unit tests with Python 3.11 or later. For installed Hermes and Discord, see the [plugin checks](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/docs/testing.md).

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-hermes"
PYTHONPATH=src python3 -B -m unittest discover -s tests/unit -v
```

### STDIO

Build the debug binary on Unix before running the [protocol tests](https://github.com/miyu4u/mayhem-adapter-stdio/tree/main/tests/runtime/).

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-stdio"
cargo build --locked
python3 tests/runtime/test_protocol.py -v
```

## Preview the docs

Use Node.js 24 or 26. Edit the Markdown in `docs/en/` and `docs/ko/`, then rebuild. Each build runs `prepare.mjs` and overwrites the generated files in `gitdoc/src/content/docs/`.

```sh
cd "$MAYHEM_ROOT/gitdoc"
npm ci
npm test
npm run build
npm run preview
```

Open `/mayhem-interconnect/` on the printed origin. For live development use `npm run dev` and restart it after editing the Markdown sources. Test search in the production preview.

## What the integration results cover

On December 8, 2026, a clean Compose install of the release candidate covered the Core build, SQLite migrations, MCP authentication and native adapter installation. Two sessions each of Pi, OMP and Hermes gave 30 distinct sender–recipient pairs.

| Scenario | Passed |
| --- | ---: |
| Requests and replies through Compose Core | 30/30 |
| One-way messages | 30/30 |
| Requests within one directory | 12/12 |
| Requests across directories | 18/18 |
| Total | 90/90 |

The tests used real host processes and session histories with scripted model responses. These counts measure communication on that candidate. They don’t measure model judgment or establish compatibility with later releases.

Regression tests cover session expiry and recovery, lost connections and responses, deduplication, ACK retries, reply correlation, outbound recovery after a restart, MCP cancellation and permissions on credential and state files. Check the [tested environments](support-matrix.md) and [run a two-session exchange](quickstart.md) on the revision you changed.
