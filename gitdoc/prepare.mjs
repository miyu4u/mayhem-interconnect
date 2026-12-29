import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { linkSections } from "./guide-sections.mjs";
import { guides, locales, scenes } from "./site.mjs";

/** @param {import("./site.mjs").Language} lang @param {string} name */
function readGuide(lang, name) {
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
  const body = [description, ...sections].join("\n\n");
  const summary = description.replaceAll("`", "");
  const metadata = `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(summary)}\n---\n\n`;
  return { metadata, body };
}

const languages = /** @type {const} */ (["en", "ko"]);
for (const { prefix } of Object.values(locales)) {
  mkdirSync(`src/content/docs/${prefix}docs`, { recursive: true });
}
for (const name of guides) {
  const pair = { en: readGuide("en", name), ko: readGuide("ko", name) };
  const bodies = linkSections(name, pair.en.body, pair.ko.body);
  for (const lang of languages) {
    const path = `src/content/docs/${locales[lang].prefix}docs/${name}.md`;
    writeFileSync(path, pair[lang].metadata + bodies[lang]);
  }
}

mkdirSync("public/scenes", { recursive: true });
for (const { file } of scenes) {
  copyFileSync(`../docs/assets/${file}.svg`, `public/scenes/${file}.svg`);
}
