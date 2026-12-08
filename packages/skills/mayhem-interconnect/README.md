# Mayhem Interconnect Skill

[한국어](README.ko.md)

Use this skill to find agent sessions connected to Mayhem, request a draft review, hand off work, and retrieve replies in the original session. The skill provides the collaboration workflow; Mayhem Core and a host adapter handle message delivery.

## Getting started

1. Copy the entire `mayhem-interconnect/` directory into your active Hermes profile's skills directory. For the default profile, the resulting path is `~/.hermes/skills/mayhem-interconnect/`. Keep `SKILL.md` and `references/` together.
2. In Hermes, open `/mayhem-interconnect` and describe the work to hand off or the question to ask.

## Collaboration workflow

- List peers and confirm the recipient by their full `session_id`.
- Use `send` for updates and handoffs. Use `ask` for questions that need a tracked reply.
- Keep the `request_id` and read `status.result` for the actual reply. The recipient uses `reply` with the original `request_id`.
- Continue independent work while waiting. Confirm completion from the reply status and the actual deliverable.

See [SKILL.md](SKILL.md) for the full workflow and [host tools and Core operations](references/host-tools-and-core-operations.md) for host tools and `mayhem_ops`.
