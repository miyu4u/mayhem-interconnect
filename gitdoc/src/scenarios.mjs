export function scenarios(text) {
  return [
    [
      "Async RPC",
      "Pi → ask #42 · " + text.review,
      "Pi · " + text.testing,
      "Hermes → reply #42 · LGTM",
      "Pi ← status #42 · LGTM",
    ],
    [text.discovery, "Pi → list-cwd", "Server · /workspace", "Pi ← Pi, Hermes"],
    [
      text.messaging,
      "Pi → send · build ready",
      "Server → Hermes · inbox",
      "Hermes ← build ready",
    ],
    [
      text.recovery,
      "Hermes · offline",
      "Pi → send · update",
      "Hermes · reconnect",
      "Hermes ← update",
    ],
  ].map(([name, ...steps]) => ({ name, steps }));
}
