import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { guideLink } from "./guide-link.mjs";
import { guides, locales, scenes } from "./site.mjs";

/** @param {import("./site.mjs").Language} lang @param {string} name */
function renderGuide(lang, name) {
  const path = `../docs/${lang}/${name}.md`;
  const source = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
  const [heading, translation, description, ...sections] = source.split("\n\n");
  const title = heading.match(/^# (.+)$/)?.[1]?.trim();
  const other = lang === "ko" ? "en" : "ko";
  const expected = `[${locales[other].label}](../${other}/${name}.md)`;
  if (!title || translation !== expected || !description?.trim()) {
    throw new Error(
      `${path}: expected a title, ${expected} and a summary paragraph`,
    );
  }

  // Starlight supplies the language switcher. Keep the source link on GitHub only.
  const body = [description, ...sections]
    .join("\n\n")
    .replace(/\]\(([^)\n]+)\)/g, (_, url) => `](${guideLink(lang, url)})`);
  const summary = description.replaceAll("`", "");
  return `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(summary)}\n---\n\n${body}`;
}

for (const lang of Object.keys(locales)) {
  if (lang !== "en" && lang !== "ko")
    throw new Error(`Unknown locale: ${lang}`);
  const dir = `src/content/docs/${locales[lang].prefix}docs`;
  mkdirSync(dir, { recursive: true });
  for (const name of guides) {
    writeFileSync(`${dir}/${name}.md`, renderGuide(lang, name));
  }
}

mkdirSync("public/scenes", { recursive: true });
for (const { file } of scenes) {
  copyFileSync(`../docs/assets/${file}.svg`, `public/scenes/${file}.svg`);
}
