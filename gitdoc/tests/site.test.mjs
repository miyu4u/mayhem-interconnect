import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { guides, locales, scenes } from "../site.mjs";
import { guideLink } from "../guide-link.mjs";
import { linkSections } from "../guide-sections.mjs";
import { copy } from "../src/copy.mjs";
import { scenarios } from "../src/scenarios.mjs";

for (const lang of Object.keys(locales)) {
  if (lang !== "en" && lang !== "ko")
    throw new Error(`Missing translation: ${lang}`);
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
    const sources = readdirSync(`../docs/${lang}`).filter((file) =>
      file.endsWith(".md"),
    );
    assert.deepEqual(
      guides.map((guide) => `${guide}.md`).sort(),
      sources.sort(),
    );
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
      traces.slice(1).map(({ steps }) => steps.at(-1)?.[1]),
      ["session_id", "inbox", "status"],
    );
    for (const { name, steps } of traces) {
      assert.ok(name.trim());
      for (const [, , detail] of steps) assert.ok(detail.trim());
    }
  });
}

/** @param {string} path */
function examples(path) {
  const source = readFileSync(path, "utf8");
  return Array.from(
    source.matchAll(/^```(sh|json|yaml)\n([\s\S]*?)\n```$/gm),
    ([, lang, body]) => {
      if (lang === "json") assert.doesNotThrow(() => JSON.parse(body), path);
      return { lang, body };
    },
  );
}

test("English and Korean readers can run the same commands and tool calls", () => {
  for (const guide of guides) {
    assert.deepEqual(
      examples(`../docs/ko/${guide}.md`),
      examples(`../docs/en/${guide}.md`),
      guide,
    );
  }
});

test("language switches keep the section without rewriting example code", () => {
  const sample = "```sh\n## Example\n[link](tools.md)\n```";
  const pair = linkSections(
    "setup",
    `## Start Core\n${sample}\n## MCP`,
    "## 서버 실행\n## MCP",
  );
  assert.equal(
    pair.en,
    `## Start Core<span id="서버-실행"></span>\n${sample}\n## MCP`,
  );
  assert.equal(pair.ko, '## 서버 실행<span id="start-core"></span>\n## MCP');
  assert.throws(() => linkSections("setup", "## Install", "### 설치"), /setup/);
});

test("guide links preserve locale, fragment and external URLs", () => {
  assert.equal(
    guideLink("en", "./installation.md#hermes-agent"),
    "/mayhem-interconnect/docs/installation/#hermes-agent",
  );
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
