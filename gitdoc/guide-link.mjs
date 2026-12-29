import { guidePath, guides, repository } from "./site.mjs";
export function guideLink(lang, target) {
  const local = target.match(/^(?:\.\.\/(en|ko)\/)?([\w-]+)\.md([?#].*)?$/);
  if (local && guides.includes(local[2])) {
    return guidePath(local[1] ?? lang, local[2]) + (local[3] ?? "");
  }
  const pkg = target.match(/^\.\.\/\.\.\/packages\/(mayhem-[\w-]+)\/(.*)$/);
  const github = "https://github.com/miyu4u";
  if (pkg)
    return `${github}/${pkg[1]}/${pkg[2].endsWith("/") ? "tree" : "blob"}/main/${pkg[2]}`;
  return target.replace(/^\.\.\/\.\.\//, `${repository}/blob/main/`);
}
