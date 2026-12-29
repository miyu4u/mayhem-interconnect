import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { base, guideGroups, locales, repository } from "./site.mjs";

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
      sidebar: [
        {
          link: "/",
          label: "Introduction",
          translations: { ko: "Mayhem 소개" },
        },
        ...guideGroups.map(({ guides, ...group }) => ({
          ...group,
          items: guides.map((slug) => `docs/${slug}`),
        })),
      ],
      social: [{ icon: "github", label: "GitHub", href: repository }],
      components: { Search: "./src/components/Search.astro" },
      customCss: ["./src/docs.css"],
      expressiveCode: {
        themes: ["github-dark", "github-light"],
        defaultProps: { frame: "none", wrap: true },
        styleOverrides: {
          borderRadius: "0.3rem",
          frames: { frameBoxShadowCssValue: "none" },
        },
      },
    }),
  ],
});
