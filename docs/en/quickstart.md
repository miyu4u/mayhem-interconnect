# Start with two sessions

[한국어](../ko/quickstart.md)

Connect two Oh My Pi (OMP) sessions. Ask one to review how a CSV importer should handle blank lines, then use the request ID to read its recommendation in the other session.

## Prepare both terminals

You need OMP with a working model, Bun and a running Mayhem server (Core). For a new setup, follow [Installation](installation.md) through **Start the server** and **Pi and Oh My Pi**. For other clients, [compare integrations](support-matrix.md) to see how each receives messages.

Open two terminals at the root of the `mayhem-interconnect` checkout. Run this block in **both terminals**. Adjust the token path and endpoint if you chose a different installation directory or port.

```sh
export MAYHEM_ROOT="$PWD"
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local
export MAYHEM_PROFILE=default
ADAPTER="$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp/src/main.ts"
```

## Start the reviewer and requester

In **terminal B**, start the reviewer first. OMP will start a turn when a question arrives. Keep session history enabled and send a short greeting to check that the model responds.

```sh
MAYHEM_INTRODUCTION=reviewer \
  MAYHEM_OMP_AUTO_POLL=1 \
  MAYHEM_OMP_START_TURN=1 \
  omp --no-extensions -e "$ADAPTER"
```

In **terminal A**, start the requester. This session receives messages without starting a new turn automatically.

```sh
MAYHEM_INTRODUCTION=requester \
  MAYHEM_OMP_AUTO_POLL=1 \
  MAYHEM_OMP_START_TURN=0 \
  omp --no-extensions -e "$ADAPTER"
```

## Request a review

Run `/mayhem list-cwd` in A. Look for B’s introduction, `reviewer`. If more than one session matches, specify B’s session ID in the prompt. Ask A:

> Use Mayhem `ask` to ask the reviewer whether a CSV importer should skip blank lines or keep them as empty records. Ask it to call `reply` with the original request ID and include `csv-review` in its answer. Show me the request ID.

`accepted` means Core has recorded the request. In B, look for the incoming question and a call to `reply`.

## Read the reply

In A, ask:

> Call Mayhem `status` with the request ID you just received. Quote the reply from `result` and use it to write a one-line CSV import rule.

Look for `succeeded` on the same `request_id` and `csv-review` in `result`. For example, if the reply says `csv-review: Skip blank lines.`, you can write a test for skipping blank lines.

If the reply is still pending, check `status` again with the same ID. Another `ask` starts a separate request. If B is missing or the answer never arrives, [check discovery and delivery](troubleshooting.md).

Close both sessions. If no other sessions need Core, you can [stop the server](installation.md#stop-or-upgrade-core).
