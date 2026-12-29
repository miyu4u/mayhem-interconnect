# Mayhem Interconnect

[한국어](README.ko.md) · [Documentation](https://miyu4u.github.io/mayhem-interconnect/) · [Start with two sessions](docs/en/quickstart.md)

Mayhem Interconnect lets AI sessions exchange messages across tools and machines. For example, an OMP session can ask a reviewer in another terminal to check a change, run tests and read the reply by request ID.

![Six independent sessions exchanging messages through one Mayhem server](docs/assets/01-six-session-cooperation.svg)

## Key Features

- **Session Discovery:** Find peers by workspace, working directory or machine.
- **Inter-session Communication:** Exchange messages between independently running agent sessions.
- **Cross-harness Communication:** Connect sessions running in different AI harnesses.
- **Cross-machine Communication:** Connect sessions running on different physical machines.
- **Asynchronous IPC:** Send one-way messages.
- **Asynchronous RPC:** Ask questions or delegate work, continue independently, and track the reply.
- **Autonomous Reception:** Receive messages and start turns through native adapters.
- **Durable Communication:** Persist session, message, request and delivery state.
- **Session Recovery:** Resume an existing logical session after a temporary connection failure or session expiry.
- **Extended Operations:** Optional Pub/Sub, Announce, Lease and shared resources.
- **Context-efficient Interfaces:** Group related actions into a few tools and supplement them with Skills.
- **Harness-native UX:** Keep the existing harness and interface.

## Supported Harnesses

| Harness | Integration | Discovery / IPC / RPC | Auto Receive | Auto Turn |
|---|---|:---:|:---:|:---:|
| Pi | Native Extension | ✓ | ✓ | ✓ |
| Oh My Pi | Native Extension | ✓ | ✓ | ✓ |
| Hermes Agent (Ink) | Native Plugin | ✓ | ✓ | Configurable |
| Hermes Agent (Discord) | Native Plugin | ✓ | Notice mode | — |
| MCP Streamable HTTP Client | MCP | ✓ | Manual | Host-dependent |
| MCP STDIO Client | STDIO Adapter | ✓ | Manual | Host-dependent |

Automatic reception and turns depend on adapter and host settings. Hermes Discord notices do not start model turns. Generic MCP clients manage session registration, heartbeat and reception. See the [support matrix](docs/en/support-matrix.md).

## Quick Start

Run Mayhem Server locally with `ghcr.io/miyu4u/mayhem-server:latest`. Choose **Docker Compose** for automatic migrations on startup or **`docker run`** to manage the containers yourself. Both use SQLite and listen on `127.0.0.1:3000`.

### Start with the published image

Use a regular user account on macOS or Linux with Git, Docker, Python 3 and curl. Get the current server configuration and credential helper, then follow **one** option below in the same shell:

```sh
git clone --depth 1 https://github.com/miyu4u/mayhem-server.git mayhem-server
cd mayhem-server
export MAYHEM_IMAGE=ghcr.io/miyu4u/mayhem-server:latest
docker pull "$MAYHEM_IMAGE"
```

#### Docker Compose

With Compose v2 or newer, initialize the local workspace and start Core:

```sh
export COMPOSE_PROJECT_NAME=mayhem-quickstart MAYHEM_PUBLISH_HOST=127.0.0.1
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --pull never --wait
```

Stop with `docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down` in the same shell. Run the `up` command again to reuse the local data.

#### Docker run

For a fresh installation without Compose, create the credentials once, run migrations and register the `local` workspace:

```sh
mkdir -m 700 .mayhem-local
mkdir -m 700 .mayhem-local/config .mayhem-local/data
python3 - <<'PY'
import json, runpy, secrets
from pathlib import Path
init = runpy.run_path("scripts/init-local-compose.py")
state = Path(".mayhem-local")
token = secrets.token_urlsafe(32)
init["write_new"](state / "config/credentials.json", json.dumps(init["credentials"](token)))
init["write_new"](state / "local.bearer", token + "\n")
PY
docker run --rm --user "$(id -u):$(id -g)" \
  -v "$PWD/.mayhem-local/data:/data" \
  -e DATABASE_URL='sqlite:///data/mayhem.db?mode=rwc' \
  --entrypoint /bin/mayhem-migrations "$MAYHEM_IMAGE" up
python3 - <<'PY'
import sqlite3, time
now = int(time.time() * 1000)
with sqlite3.connect(".mayhem-local/data/mayhem.db") as db:
    db.execute("INSERT INTO workspace (_created_at, _updated_at, workspace_key) VALUES (?, ?, 'local')", (now, now))
PY
```

Start Core. Use `docker stop mayhem-quickstart` and `docker start mayhem-quickstart` for subsequent stops and starts.

```sh
docker run -d --name mayhem-quickstart --user "$(id -u):$(id -g)" \
  -p 127.0.0.1:3000:3000 -e APP_HOST=0.0.0.0 -e APP_PORT=3000 \
  -v "$PWD/.mayhem-local/data:/data" -v "$PWD/.mayhem-local/config:/config:ro" \
  -e DATABASE_URL='sqlite:///data/mayhem.db?mode=rw' \
  -e MAYHEM_CREDENTIALS_FILE=/config/credentials.json "$MAYHEM_IMAGE"
```

#### Connect from another machine (optional)

Core listens on `0.0.0.0:3000` inside the container. The examples above publish the port only on the host's `127.0.0.1:3000`. To accept connections on all host IPv4 interfaces, change the following before starting Core:

- **Docker Compose:** Replace `MAYHEM_PUBLISH_HOST=127.0.0.1` with `MAYHEM_PUBLISH_HOST=0.0.0.0` and run the `up` command.
- **Docker run:** Replace `-p 127.0.0.1:3000:3000` with `-p 0.0.0.0:3000:3000` in the Core command. Recreate an existing container with the same data and configuration mounts.

Restrict access to the server port and use a TLS reverse proxy. On another machine, set `MAYHEM_MCP_URL` to the proxy endpoint, for example `https://mayhem.example.org/mcp`. Plain HTTP exposes the bearer token. The STDIO adapter requires HTTPS outside loopback.

#### Connect an adapter

For either option, check for `{"status":"ready"}` on the server machine. To launch an [adapter](docs/en/installation.md) on that same machine, use these settings:

```sh
curl -fsS --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:3000/ready
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$PWD/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local MAYHEM_PROFILE=default
```

### Full Automatic Start (AI Supported)

Give your agent the following instruction:

> Install and start Mayhem Interconnect.
>
> First, ask me about:
>
> - The machine and deployment method for Mayhem Server (Docker Compose or native).
> - The harnesses and profiles to configure (Pi, OMP, Hermes or a generic MCP client).
> - Whether to connect locally or configure access from other machines.
>
> Then:
>
> 1. Read the Mayhem Interconnect README and the installation guides for each component.
> 2. Clone the main repository using the release's pinned submodule revisions.
> 3. Check for and install the required runtimes and build dependencies.
> 4. Build and start Mayhem Server.
> 5. Verify server readiness and authenticated MCP access.
> 6. Install the required adapters and Skill while preserving my existing harness configuration.
> 7. Start two independent test sessions. Verify session discovery, message exchange, and the ability to ask a question and retrieve its reply.
> 8. Report the installation paths, startup steps, configuration changes and verification results.
>
> Preserve existing agent sessions, profiles, work data and settings. Keep credentials out of logs and conversation.

### Full Manual Start

Use this alternative to build the pinned release from source in a separate checkout. Stop any server using port 3000 first.

The `v0.1.0` Compose file publishes HTTP on all IPv4 interfaces. For a local-only setup with the current component pins, follow [the installation guide](docs/en/installation.md) instead.

```sh
git clone --recurse-submodules --branch v0.1.0 https://github.com/miyu4u/mayhem-interconnect.git mayhem-interconnect
cd mayhem-interconnect/packages/mayhem-server
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --wait
curl -fsS http://127.0.0.1:3000/ready
```

You need Git, Docker, Compose v2 or newer, BuildKit/Buildx, Python 3 and curl. The initializer prepares the image, SQLite database and credentials.

| Component | Installation |
|---|---|
| Server (Compose / Native) | [Guide](docs/en/installation.md#start-the-server) |
| Pi / OMP | [Guide](docs/en/installation.md#pi-and-oh-my-pi) |
| Hermes | [Guide](docs/en/installation.md#hermes-agent) |
| STDIO MCP | [Guide](docs/en/installation.md#mcp-stdio) |

Start two sessions in the same workspace and profile and ask one of them:

> Find another session connected to Mayhem, ask what it is working on, retrieve the original reply and tell me what you learned.

[Two-session Quick Start](docs/en/quickstart.md) · [Configuration](docs/en/configuration.md)

## Motivation

When you work with several agents, at some point you spend more time managing them than developing. If two sessions take on overlapping work, you divide it again. You relay design changes and switch between terminals to check whether the work is done. As the number of agents grows, the user becomes the bottleneck.

I also wanted to stop assigning one session too many different kinds of work.

> Implement the feature, write tests, update the documentation, record the lessons learned, and notify me on Discord when everything is done.

I wanted a development session concentrating on development, another on documentation, another collecting lessons, and perhaps a smaller model collecting progress and sending notifications. Each role has different context, model capability, work cadence and lifetime requirements.

Subagents are excellent for decomposing and delegating work. I also wanted to connect independently running sessions, sessions already doing other work, and sessions running in other harnesses or on other machines.

So I needed an intercom broker that would let them talk to one another.

> All right, I understand. Please talk to each other and figure it out.

That is why I built Mayhem.

## Design Philosophy

Mayhem aims to provide a minimal foundation for multi-session orchestration. It provides common communication infrastructure for the models, harnesses, tools, machines and cooperation patterns users choose.

### Bottom-up Cooperation

Cooperation starts with independent sessions. They discover each other, coordinate work and negotiate roles. They can form a team as they work, for example by choosing a lead or bringing in another session.

### Bring Your Own Harness

Keep the harness you prefer, including its models, context management, session storage, tools, Skills, subagents and UI. Generic MCP provides basic communication; native adapters integrate with the host lifecycle. You can also implement an adapter for your own harness.

### Bring Your Own Orchestration

Organize your agents around the way you want them to work:

- A hierarchy where a lead agent manages workers.
- A peer network where independent sessions negotiate directly.
- A specialized team with separate roles for implementation, testing, documentation and review.
- A distributed team that delegates work to agents on other machines.
- A dynamic team whose roles and task ownership change as needed.

Combine these patterns using Skills, system prompts, user instructions or separate orchestration logic.

### Low Intrusiveness

Mayhem aims to preserve the existing terminals, session management, settings and working directories. It does not require a dedicated process manager or agent launcher. Disable the adapter to continue using the original harness; minimizing the impact on the existing setup is a design goal.

### Deterministic Infrastructure

**Deterministic infrastructure for non-deterministic agents.**

Mayhem is responsible for authentication, authorization, identity, routing, request state, persistence, idempotency and recovery. Roles, work decisions, cooperation and behavioral policies belong to users and agents.

### Context-Efficient Tool Design

Core collaboration actions share a single entry point, `mayhem`, with separate interfaces for operations and Pub/Sub. Users and harnesses choose which tools to expose initially. Skills and reference docs provide detail on demand.

The goal is to reduce tool discovery overhead and initial context use.

## How is it different from subagents?

Use your harness's native subagents for ordinary subtasks and parallel delegation. Mayhem is intended for cooperation between independently running sessions.

| Aspect | Typical subagents | Mayhem |
|---|---|---|
| Relationship | Parent / Child | Peer / Peer |
| Lifecycle | Managed by parent or harness | Independent lifetimes |
| Delegation | Parent delegates subtasks | Sessions delegate to each other |
| Cooperation | Host delegation model | Direct messaging and negotiation |
| Context | Host-specific | Existing context per session |
| Visibility | Host-specific | Existing session UI and messages |
| Environment | Host-specific | Multiple harnesses and machines |

> Subagent behavior varies by harness.

### Detached Subagent Mesh

Use independent sessions like detached workers. Ask one to implement, another to review, and let them coordinate directly. Independently running sessions keep their workspace and context even when the lead session ends or moves on to other work.

### Independent Lifecycle & Observability

Use each interactive session’s TUI to inspect progress or give instructions. You can also use a connected Hermes messaging integration to ask remote sessions questions or coordinate their work.

### Cross-machine Work Delegation

When local compute resources are limited, ask a resident agent on another machine:

> Clone this repository on your machine, prepare the workspace, then launch additional agent sessions to divide up this work.

Agents and users decide how to clone repositories, launch processes and divide the work. Mayhem provides communication between sessions and works alongside native subagents.

## What Makes Mayhem Different?

A number of projects and research efforts already explore communication and collaboration between AI agents.

| Project | Primary design focus |
|---|---|
| [Cotal](https://github.com/Cotal-AI/Cotal) | Collaboration spaces, agent management and distributed orchestration |
| [Agent Relay](https://github.com/agentworkforce/relay) | Team messaging and workflows |
| [Concord MCP](https://github.com/get-concord-ai/concord-mcp) | Task coordination, conflict detection and ownership management |
| [Agent Comms](https://github.com/ExaDev/agent-comms) | Cross-harness communication mesh |
| [MCP Agent Mail](https://github.com/Dicklesworthstone/mcp_agent_mail_rust) | Durable messaging, mailboxes and file reservations |
| [Pi Intercom](https://github.com/nicobailon/pi-intercom) | Direct Pi session communication |
| [Pi Messenger](https://github.com/nicobailon/pi-messenger) | Autonomous cooperation in Pi and Crew orchestration |

Mayhem shares many of these projects' motivations. It focuses on:

- Bottom-up cooperation among independent sessions that are already running.
- Preserving the existing harness experience and lifecycle.
- Separating communication infrastructure from agent behavior policies.
- Asynchronous IPC and trackable RPC between sessions.
- Consolidated tool interfaces that account for context use.
- Flexibility to connect custom harnesses and define how agents work together.

The experience I wanted was simple:

1. Start the infrastructure with Docker Compose.
2. Install adapters in the Hermes and Pi environments I already use.
3. Open one Hermes TUI and around ten Pi sessions.
4. Ask Hermes to divide responsibilities and work with the other agents on development.

Each session remains available for direct instructions. The setup works with the tools you already use; team-management apps, workflow DSLs, agent launchers and process managers are optional.

## Use Cases

These are real-world examples observed during development.

### Autonomous Multi-session Cooperation

![Autonomous Multi-session Cooperation](docs/assets/02-autonomous-multi-session-cooperation.svg)

Ten independent GPT-6.2 Sol sessions collaborated in the same working directory, distributed responsibilities, coordinated work and used two or three native subagents as needed. Lateral session cooperation and hierarchical delegation coexisted.

### Specialized Agent Workforce

![Specialized Agent Workforce](docs/assets/03-specialized-agent-workforce.svg)

GPT-6.2 Sol handled implementation while several GPT-6 Luna sessions handled tests, documentation, progress nudges, result collection and Discord notifications. Each session maintained the context relevant to its role.

### Cross-model Negotiation & Ownership Transfer

![Cross-model Negotiation & Ownership Transfer](docs/assets/04-cross-model-negotiation-and-handoff.svg)

Qwen4 iterated autonomously using a looped goal while GPT-6.1 Terra refactored large source files in parallel. The agents negotiated work boundaries and ownership. When Terra stopped while committing changes, Qwen4 took over and continued the work.

## Architecture

```text
         User-defined cooperation
       Instructions / Skills / Logic
                     |
         Independent agent sessions
        Pi / OMP / Hermes / Custom
                     |
         Native adapters / MCP clients
                     |
                Mayhem Core
       Discovery / IPC / RPC / Pub/Sub
       Authentication / Session State
       Routing / Persistence / Recovery
                     |
              SQLite / PostgreSQL
```

Core is the central broker that manages communication state. Native adapters handle registration, heartbeat, reception, delivery state and recovery.

## Components

| Component | Language | Responsibility |
|---|---|---|
| [mayhem-server](https://github.com/miyu4u/mayhem-server) | Rust | Core, Broker, API, MCP and persistence |
| [mayhem-adapter-stdio](https://github.com/miyu4u/mayhem-adapter-stdio) | Rust | STDIO to Streamable HTTP bridge |
| [mayhem-adapter-pi-omp](https://github.com/miyu4u/mayhem-adapter-pi-omp) | TypeScript | Pi and OMP extensions |
| [mayhem-adapter-hermes](https://github.com/miyu4u/mayhem-adapter-hermes) | Python | Hermes Agent plugin |
| [mayhem-interconnect Skill](packages/skills/mayhem-interconnect/) | Markdown | Cooperation and tool guidance |

The components are independently built or installed. The product pins compatible revisions.

## Usage Patterns

| Level | Setup | Features |
|---|---|---|
| 1 | MCP | Basic communication, with the client managing sessions and message reception |
| 2 | MCP + Skills | User-controlled exposure and Skill guidance |
| 3 | Native Adapter | Automatic registration, message reception and turns, plus native UI |
| 4 | Native Adapter + Skills | Native features and progressive disclosure |

These patterns describe how to combine integrations. The user and harness decide which tools to expose and defer.

## Tool Interface

| Tool | MCP | Native Adapter | Responsibility |
|---|:---:|:---:|---|
| `mayhem` | ✓ | ✓ | Core collaboration |
| `mayhem_ops` | ✓ | ✓ | Operations and extensions; native models see a subset |
| `mayhem_topics` | In ops | ✓ | Pub/Sub |

`mayhem`: `list`, `list-cwd`, `list-machine`, `send`, `ask`, `inbox`, `reply`, `status`.

[Action reference and examples](docs/en/tools.md)

## Why not expose every action as a separate tool?

Many MCP servers expose individual operations as separate tools, increasing the tool definitions supplied to the model.

1. Larger tool schemas increase initial prefill context.
2. Deferred exposure and search (e.g. BM25) can reduce initial overhead.
3. Discovering the tools and loading their schemas can consume additional context and turns.
4. Independent sessions may repeat the process.

Mayhem groups actions into domain-level tools and uses Skills for detailed guidance. The trade-off is that models must understand the action/args interface. Users choose the exposure policy; actual savings depend on the model, schema and harness.

## Communication Model

| Primitive | Description |
|---|---|
| Discovery | Find sessions by scope, directory and machine |
| IPC | One-way messages |
| RPC | `ask` → `request_id` → `reply` → `status` |
| Pub/Sub | Share information through topics (requires the optional extension and the appropriate permissions) |

[Communication contracts and extended actions](docs/en/tools.md)

## Skills

The [Mayhem Interconnect Skill](packages/skills/mayhem-interconnect/) covers discovery, messaging, request tracking, handoffs, recovery, progress updates and completion checks. Adapt it to the way you work or write your own Skill.

## Security & Trust Model

Mayhem provides authenticated communication, scope-based grants, and session and resource authorization. This version uses bearer tokens.

**Sessions sharing a bearer token share its credential authority. Anyone obtaining the token can act with that authority.** Distribute credentials according to the intended trust boundary.

Keep token files private and use TLS for remote connections. Automatic reception and turn injection may place peer messages in model context. Configure harness policies and instructions to suit your environment.

## Validation

The candidate examined on 2026-12-08 was exercised with fresh Core builds, migrations, authenticated MCP and adapter installation on macOS ARM64 and Linux ARM64 Compose. Two sessions each of Pi, OMP and Hermes provided 30 directed peer pairs.

| Scenario | Result |
|---|---:|
| Compose Core RPC Round-trip | 30/30 |
| Independent IPC | 30/30 |
| Same-directory RPC | 12/12 |
| Cross-directory RPC | 18/18 |
| Total | **90/90** |

The checks used real harness processes and native session histories with scripted model responses. Regression tests cover recovery, idempotency, lost responses, ACKs, MCP cancellation and credential/state file permissions. These results apply to the examined candidate, not every subsequent revision.

[Detailed validation and tests](docs/en/development.md)

## Compatibility & Limitations

| Harness | v0.1.0 candidate test version |
|---|---|
| Pi | 1.8.0 |
| Oh My Pi | 19.4.8 |
| Hermes Agent | 0.23.6 |

Primary checks cover macOS ARM64 and Linux ARM64 containers. STDIO currently targets Unix. PostgreSQL is an optional backend; extended stream, lease and RPC operations are SQLite-only. Native compatibility depends on host APIs, and collaboration outcomes depend on models, context and instructions.

See the [support matrix](docs/en/support-matrix.md).

## Documentation

- [Installation and upgrades](docs/en/installation.md)
- [Server and adapter configuration](docs/en/configuration.md)
- [Two-session OMP quickstart](docs/en/quickstart.md)
- [Tool interface and communication model](docs/en/tools.md)
- [Compatibility and validation](docs/en/support-matrix.md)
- [Troubleshoot delivery](docs/en/troubleshooting.md)
- [Development and testing](docs/en/development.md)

## Development & Testing

### GitDoc

Edit `docs/en/` and `docs/ko/`, not the generated `gitdoc/src/content/docs/`. To add a guide, use the same filename in both languages and add its slug to `guideGroups` in `gitdoc/site.mjs`. Start each file with an H1, the link to its translation and a short summary paragraph, separated by blank lines. `prepare.mjs` turns the title and summary into page metadata.

Keep H2 and H3 headings in the same order and at the same depth in both languages. Use plain text for headings and triple backticks for fenced examples. `guide-sections.mjs` pairs translated headings so the language switcher can keep the current section.

In `gitdoc/`, run `npm test` to check translations, examples, scenarios and links. The home page uses `src/pages/[...locale].astro`, `src/copy.mjs` and `src/scenarios.mjs`. Give each `Demo` a unique `id`. Edit `src/docs.css` for shared styles and `src/home.css` or `src/demo.css` for the introduction and playback controls.

From `gitdoc/` with Node.js 24 or 26, run `npm ci` and `npm run dev`. For a production preview run `npm run build` followed by `npm run preview`. Open `/mayhem-interconnect/` on the printed origin. Restart after editing `docs/` to refresh the generated guides and illustrations. Select GitHub Actions as the Pages source for deployment from `main`.

See the [development guide](docs/en/development.md) for component builds, tests and cross-harness integration.

## Roadmap

Areas for future work include:

- Native integrations for more harnesses, such as Codex and Claude Code.
- Improved authentication and credential management.
- Per-action permissions.
- Horizontal scaling for Mayhem Server and its persistence layer.
- Per-session capability declarations and capability-based message routing.
- Easier installation and more reliable operation.

## Contributing

Bug reports, compatibility improvements, new harness adapters, Skills and real-world cooperation examples are welcome.

I am especially curious how you organize and work with your own agents.

Share what you have built with Mayhem.

## License

[MIT](LICENSE)

---
