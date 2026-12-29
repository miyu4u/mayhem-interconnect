import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { guides, locales, scenes } from "../site.mjs";
import { guideLink } from "../guide-link.mjs";
import { copy } from "../src/copy.mjs";
import { scenarios } from "../src/scenarios.mjs";

for (const lang of Object.keys(locales)) {
  test(`${lang}: translation and source coverage`, () => {
    assert.deepEqual(
      Object.keys(copy[lang]).sort(),
      Object.keys(copy.en).sort(),
    );
    for (const value of Object.values(copy[lang])) assert.ok(value.trim());
    for (const scene of scenes) {
      assert.ok(scene[lang].trim());
      assert.ok(existsSync(`../docs/assets/${scene.file}.svg`), scene.file);
    }
    for (const guide of guides) {
      const path = `../docs/${lang}/${guide}.md`;
      assert.ok(existsSync(path), path);
    }
  });

  test(`${lang}: the reviewer replies before the requester reads the result`, () => {
    const traces = scenarios(lang);
    assert.deepEqual(
      traces[0].steps.map(([actor, action]) => [actor, action]),
      [
        ["Pi", "list-cwd"],
        ["Pi", "ask"],
        ["Hermes", "reply"],
        ["Pi", "status"],
      ],
    );
    assert.deepEqual(
      traces.slice(1).map(({ steps }) => steps.at(-1)[1]),
      ["session_id", "inbox", "status"],
    );
    for (const { name, steps } of traces) {
      assert.ok(name.trim());
      for (const [, , detail] of steps) assert.ok(detail.trim());
    }
  });
}

test("guide links preserve locale, fragment and external URLs", () => {
  assert.equal(
    guideLink("ko", "tools.md#rpc"),
    "/mayhem-interconnect/ko/docs/tools/#rpc",
  );
  assert.equal(
    guideLink("ko", "../en/tools.md"),
    "/mayhem-interconnect/docs/tools/",
  );
  const external = "https://github.com/miyu4u/mayhem-server";
  assert.equal(guideLink("en", external), external);
  assert.equal(
    guideLink("en", "../../packages/mayhem-server/README.md"),
    `${external}/blob/main/README.md`,
  );
  assert.equal(
    guideLink("en", "../../packages/mayhem-server/app/"),
    `${external}/tree/main/app/`,
  );
});
