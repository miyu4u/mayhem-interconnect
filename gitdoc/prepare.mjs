import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { locales, guides, scenes } from "./site.mjs";
import { guideLink } from "./guide-link.mjs";

for (const lang of Object.keys(locales)) {
  const dir = `src/content/docs/${locales[lang].prefix}docs`;
  mkdirSync(dir, { recursive: true });
  for (const name of guides) {
    const source = readFileSync(`../docs/${lang}/${name}.md`, "utf8");
    const [, title, body] = source.match(/^# (.+)\n([\s\S]*)$/);
    const text = body.replace(
      /\]\(([^)]+)\)/g,
      (_, url) => `](${guideLink(lang, url)})`,
    );
    writeFileSync(
      `${dir}/${name}.md`,
      `---\ntitle: ${JSON.stringify(title)}\n---\n${text}`,
    );
  }
}
mkdirSync("public/scenes", { recursive: true });
for (const { file: scene } of scenes)
  copyFileSync(`../docs/assets/${scene}.svg`, `public/scenes/${scene}.svg`);
