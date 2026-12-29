import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { base, guides, locales } from "./site.mjs";
export default defineConfig({
  site: "https://miyu4u.github.io",
  base,
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "Mayhem Interconnect",
      locales: {
        root: { label: locales.en.label, lang: "en" },
        ko: { label: locales.ko.label },
      },
      sidebar: guides.map((name) => ({ slug: `docs/${name}` })),
    }),
  ],
});
