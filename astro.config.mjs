// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

// GitHub Pages project site: https://dereoduran.github.io/tft-data-legend/
export default defineConfig({
  site: "https://dereoduran.github.io",
  base: "/tft-data-legend",
  trailingSlash: "always",
  // Analyses are written in MDX: Markdown that takes the site's components (src/pages/analyses/).
  integrations: [mdx()],
});
