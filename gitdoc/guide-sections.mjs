import GithubSlugger from "github-slugger";
import { guideLink } from "./guide-link.mjs";

/** @param {import("./site.mjs").Language} lang @param {string} body */
function sections(lang, body) {
  const slugger = new GithubSlugger();
  const headings = [];
  const lines = body.split("\n");
  let inCode = false;
  for (const [index, line] of lines.entries()) {
    if (line.startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const heading = line.match(/^(#{2,3}) (.+)$/);
    if (heading) {
      headings.push({
        index,
        level: heading[1],
        slug: slugger.slug(heading[2]),
      });
    }
    lines[index] = line.replace(
      /\]\(([^)]+)\)/g,
      (_, url) => `](${guideLink(lang, url)})`,
    );
  }
  return { lines, headings };
}

/**
 * Starlight keeps the URL fragment when changing languages. Give each section
 * its translated ID as well, without changing the local table of contents.
 * @param {string} name
 * @param {string} english
 * @param {string} korean
 */
export function linkSections(name, english, korean) {
  const en = sections("en", english);
  const ko = sections("ko", korean);
  if (
    en.headings.length !== ko.headings.length ||
    en.headings.some((h, i) => h.level !== ko.headings[i].level)
  ) {
    throw new Error(
      `${name}: translations must have matching section levels and order`,
    );
  }
  for (const [i, a] of en.headings.entries()) {
    const b = ko.headings[i];
    if (a.slug === b.slug) continue;
    en.lines[a.index] += `<span id="${b.slug}"></span>`;
    ko.lines[b.index] += `<span id="${a.slug}"></span>`;
  }
  return { en: en.lines.join("\n"), ko: ko.lines.join("\n") };
}
