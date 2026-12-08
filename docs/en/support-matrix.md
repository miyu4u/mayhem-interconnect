# Support matrix — v0.1.0 source candidate

[한국어](../ko/support-matrix.md) · [README](../../README.md)

See the [installation guide](installation.md). This matrix covers the source candidate.

| Component or path | Environment | What was checked |
| --- | --- | --- |
| Core + SQLite Compose | Linux arm64 container on macOS arm64; Rust 1.99 build image; Docker Compose 5.7.0; Python 3.15.2 on the host | Fresh migrations, `/health`, `/ready`, and authenticated MCP discovery. |
| Core native SQLite | macOS arm64; Rust/Cargo 1.100.1 | Locked workspace tests and native Core integration fixtures. |
| OMP | OMP 19.4.8, Bun 1.4.6, macOS arm64 | Frozen dependencies, TypeScript checks, adapter tests, and a same-directory ask → automatic reception → reply → status round trip between two installed hosts against Core and a scripted model. |
| Pi | Pi 1.8.0, Bun 1.4.6, macOS arm64 | First-turn delivery, host receive policy and recovery after a lost acknowledgment with fixture MCP and model endpoints. |
| Hermes | Hermes Agent 0.23.6, Python 3.14.9, macOS arm64; plugin minimum is declared as Hermes 0.23.5 | Installed Hermes ↔ OMP round trip against Core and a scripted model; Core expiry and registration recovery; Discord admission regression with a local fixture. A public Discord guild round trip is not part of the release checks. |
| STDIO | macOS arm64; Rust/Cargo 1.100.1 and Python 3.15.2 | Protocol regressions, authenticated tool discovery, HTTP/stdio request and reply, cancellation, and independent Core lifetime. |
| PostgreSQL | Optional Core backend | Not part of the SQLite Quickstart. Extended topic, lease, and RPC operations are SQLite-only. |
