import { defineConfig } from "vitest/config";
import { loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function publicMetadata(origin: string): Plugin {
  const site = new URL(origin);
  if (
    !["http:", "https:"].includes(site.protocol) ||
    site.href !== site.origin + "/"
  ) {
    throw new Error(
      "SITE_ORIGIN must be the public HTTP(S) origin, without a path.",
    );
  }
  return {
    name: "portfolio-public-metadata",
    apply: "build",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return {
          html: html.replace(
            'content="/images/hero.webp"',
            `content="${site.origin}/images/hero.webp"`,
          ),
          tags: [
            {
              tag: "link",
              attrs: { rel: "canonical", href: site.href },
              injectTo: "head",
            },
          ],
        };
      },
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.href}</loc></url></urlset>\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const { SITE_ORIGIN } = loadEnv(mode, process.cwd(), "SITE_");
  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(SITE_ORIGIN ? [publicMetadata(SITE_ORIGIN)] : []),
    ],
    test: { include: ["tests/unit/**/*.test.ts"] },
  };
});
