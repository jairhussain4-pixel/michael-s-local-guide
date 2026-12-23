// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";

const HTML_PAGES: Record<string, string> = {
  "/": "index.html",
  "/index.html": "index.html",
  "/thrive": "thrive/index.html",
  "/thrive/": "thrive/index.html",
  "/thrive/index.html": "thrive/index.html",
  "/thrive/seed": "thrive/seed/index.html",
  "/thrive/seed/": "thrive/seed/index.html",
  "/thrive/seed/index.html": "thrive/seed/index.html",
  "/ttf-privacy": "ttf-privacy/index.html",
  "/ttf-privacy/": "ttf-privacy/index.html",
  "/ttf-privacy/index.html": "ttf-privacy/index.html",
  "/ttf-terms": "ttf-terms/index.html",
  "/ttf-terms/": "ttf-terms/index.html",
  "/ttf-terms/index.html": "ttf-terms/index.html",
  "/thrive/media/voz": "thrive/media/voz/index.html",
  "/thrive/media/voz/": "thrive/media/voz/index.html",
  "/thrive/media/voz/index.html": "thrive/media/voz/index.html",
};

const FONT_CSS_PATH = "/_external/fonts.googleapis.com/css2__40c5de79";

function sacredStaticPagesPlugin(): Plugin {
  return {
    name: "sacred-static-pages",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
          next();
          return;
        }

        const pathname = (req.url ?? "/").split("?")[0] ?? "/";

        if (pathname === FONT_CSS_PATH) {
          const css = readFileSync(resolve(server.config.root, "public", FONT_CSS_PATH.slice(1)));
          res.statusCode = 200;
          res.setHeader("Content-Type", "text/css; charset=utf-8");
          res.setHeader("Cache-Control", "public, max-age=3600");
          if (req.method === "HEAD") {
            res.end();
            return;
          }
          res.end(css);
          return;
        }

        const relative = HTML_PAGES[pathname];
        if (!relative) {
          next();
          return;
        }

        const html = readFileSync(resolve(server.config.root, "public", relative));
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        res.end(html);
      });
    },
  };
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  plugins: [sacredStaticPagesPlugin()],
});
