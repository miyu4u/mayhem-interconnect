# Local Core setup and upgrade

## When to use

Start a local SQLite-backed Mayhem Core, upgrade an existing Compose instance, or isolate Core readiness from host adapter problems.

## Before you start

Use the approved release checkout and verify its server README and Compose files. The current source layout puts `Compose.yaml`, `ContainerFile`, and `scripts/init-local-compose.py` in `packages/mayhem-server/`. The commands below assume Docker Compose v2, Python 3, and curl. Confirm the intended project, address, port, state directory, and adapter scope before starting. The default Compose port is published on all IPv4 interfaces; restrict access and use TLS for remote bearer-token clients.

## Procedure

1. For a fresh local instance, run from `packages/mayhem-server/` as the state owner:

   ```sh
   python3 scripts/init-local-compose.py
   docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --wait
   curl -fsS http://127.0.0.1:3000/ready
   ```

2. Configure the adapter with `http://127.0.0.1:3000/mcp`, the absolute path to `.mayhem-local/local.bearer`, and scope `local/default` for this default instance. Keep the bearer token file private and separate from Core's credential configuration. For a different port or stack, match the resolved URL and use the intended Compose project and state directory consistently.
3. For an existing instance, identify its active Compose project, environment, data mount, running image, and revision before changing it. Confirm the target SHA; build or initialize from the approved clean revision without modifying unrelated working-tree edits. Stop the stack and back up its state before upgrading. Follow that release's migration procedure; the current initializer can be rerun against the intended existing state to apply migrations without replacing credentials. Do not create a fresh state directory by accident.
4. Restart the intended stack with its existing data and environment. If the installed topology shares Core's network namespace with a proxy, recreate both services together. For the current shipped Compose setup, Core publishes its port directly; no separate proxy container is required for the default local setup. Use the release's build and image-selection procedure rather than assuming the old image tag or build command still applies.
5. Reconnect each affected adapter using its existing configuration and query authenticated discovery after reconnect completes. For an installed Hermes plugin, verify the target profile and whether the current process or only a fresh conversation can see the adapter. For Pi or OMP, ensure the launching process has the intended endpoint, token-file path, and scope.

## Verification

Record the full deployed revision, observed image or revision label where available, running service state, and `/ready` result. `/health` shows that the process responds; `/ready` shows broker readiness. Verify adapter connectivity through authenticated discovery. Claim cross-session or cross-host messaging only after observing the intended peer receive and reply through its native host path. Record whether local edits, state, and credentials were preserved.
