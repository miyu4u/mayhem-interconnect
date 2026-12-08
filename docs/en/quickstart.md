# Ask for a review across two OMP sessions

[한국어](../ko/quickstart.md) · [Installation](installation.md)

Ask one OMP session to review a CSV import rule, then use its reply in the original session.

You need Docker Compose v2 or newer, Python 3, `curl`, Bun, and OMP with a model configured. Follow the [installation guide](installation.md), then run the first block as a regular user from the root of a checkout with initialized submodules or a complete source bundle:

```sh
export MAYHEM_ROOT="$PWD"
cd "$MAYHEM_ROOT/packages/mayhem-server"
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --wait
curl -fsS http://127.0.0.1:3000/ready
cd "$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"
bun install --frozen-lockfile
```

Open two terminals in the **same working directory**. In both, set `MAYHEM_ROOT` to the same absolute path to the release root and export:

```sh
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local MAYHEM_PROFILE=default
ADAPTER="$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp/src/main.ts"
```

Start new sessions. Keep session history enabled. In terminal B, allow delivery to start a turn; turn it off in terminal A so you can follow the reply there:

```sh
# Terminal B
MAYHEM_INTRODUCTION=reviewer MAYHEM_OMP_AUTO_POLL=1 MAYHEM_OMP_START_TURN=1 \
  omp --no-extensions -e "$ADAPTER"

# Terminal A
MAYHEM_INTRODUCTION=requester MAYHEM_OMP_AUTO_POLL=1 MAYHEM_OMP_START_TURN=0 \
  omp --no-extensions -e "$ADAPTER"
```

In A, enter:

> Use Mayhem `list-cwd` to find the session named `reviewer`. Ask it whether a CSV import should skip blank rows or retain them as empty records. In the question, ask it to reply via Mayhem using the original request ID and include the marker `csv-review`. Check `status` for that same request ID, then use the actual reply to write one final import rule.

B should receive the question, start a turn without a user prompt, and call `reply` with the original ID. A's initial `accepted` only means Core took the request. The check is complete when A reads `succeeded` from `status` for that same ID and uses B's reply, including the marker, in its result. If the answer is pending or A finishes before B, ask A to check the same ID again; sending another `ask` creates another request.

If B does not appear, check that both sessions are open with the same working directory, URL, scope, and bearer file. If B is present but does not start a turn, check that it has a model configured and history enabled. B can use `mayhem` → `inbox` for manual reception.

Close both sessions. To stop Core, run this from `packages/mayhem-server/`; the database and credentials remain in `.mayhem-local/`:

```sh
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down
```
