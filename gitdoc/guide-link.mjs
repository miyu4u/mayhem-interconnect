import { guidePath, guides, repository } from "./site.mjs";

/** @param {import("./site.mjs").Language} lang @param {string} target */
export function guideLink(lang, target) {
  const local = target.match(
    /^(?:\.\.\/(en|ko)\/|\.\/)?([\w-]+)\.md([?#].*)?$/,
  );
  if (local && guides.includes(local[2])) {
    const locale = local[1];
    return (
      guidePath(locale === "en" || locale === "ko" ? locale : lang, local[2]) +
      (local[3] ?? "")
    );
  }
  const pkg = target.match(/^\.\.\/\.\.\/packages\/(mayhem-[\w-]+)\/(.*)$/);
  const github = "https://github.com/miyu4u";
  if (pkg)
    return `${github}/${pkg[1]}/${pkg[2].endsWith("/") ? "tree" : "blob"}/main/${pkg[2]}`;
  return target.replace(/^\.\.\/\.\.\//, `${repository}/blob/main/`);
}
