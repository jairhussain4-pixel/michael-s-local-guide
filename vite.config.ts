// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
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
  "/members": "members/index.html",
  "/members/": "members/index.html",
  "/members/index.html": "members/index.html",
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

        if (
          (pathname.startsWith("/thrive/media/") || pathname.startsWith("/members/")) &&
          !pathname.includes("..")
        ) {
          const filePath = resolve(server.config.root, "public", pathname.replace(/^\/+/, ""));
          const publicRoot = resolve(server.config.root, "public");
          if (
            (filePath === publicRoot || filePath.startsWith(publicRoot + sep)) &&
            existsSync(filePath) &&
            statSync(filePath).isFile()
          ) {
            const size = statSync(filePath).size;
            const ext = pathname.slice(pathname.lastIndexOf(".")).toLowerCase();
            const types: Record<string, string> = {
              ".mp4": "video/mp4",
              ".mp3": "audio/mpeg",
              ".jpg": "image/jpeg",
              ".jpeg": "image/jpeg",
              ".png": "image/png",
              ".webp": "image/webp",
              ".js": "text/javascript; charset=utf-8",
              ".pdf": "application/pdf",
              ".json": "application/json; charset=utf-8",
            };
            const contentType = types[ext];
            if (contentType) {
              const rangeHeader = typeof req.headers.range === "string" ? req.headers.range : "";
              const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
              res.setHeader("Content-Type", contentType);
              res.setHeader("Accept-Ranges", "bytes");
              res.setHeader("Cache-Control", "public, max-age=3600");
              let start = 0;
              let end = size - 1;
              let status = 200;
              if (match) {
                const rawStart = match[1] === "" ? NaN : Number(match[1]);
                const rawEnd = match[2] === "" ? NaN : Number(match[2]);
                if (!Number.isNaN(rawStart) || !Number.isNaN(rawEnd)) {
                  if (Number.isNaN(rawStart)) {
                    start = Math.max(0, size - rawEnd);
                    end = size - 1;
                  } else {
                    start = rawStart;
                    end = Number.isNaN(rawEnd) ? size - 1 : Math.min(rawEnd, size - 1);
                  }
                  if (start >= 0 && start < size && end >= start) {
                    status = 206;
                    res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
                  } else {
                    start = 0;
                    end = size - 1;
                  }
                }
              }
              res.statusCode = status;
              res.setHeader("Content-Length", String(end - start + 1));
              if (req.method === "HEAD") {
                res.end();
                return;
              }
              const buf = Buffer.alloc(end - start + 1);
              const fd = openSync(filePath, "r");
              try {
                readSync(fd, buf, 0, buf.length, start);
              } finally {
                closeSync(fd);
              }
              res.end(buf);
              return;
            }
          }
        }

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

        if (pathname === "/members") {
          const searchIndex = (req.url ?? "").indexOf("?");
          const search = searchIndex >= 0 ? (req.url ?? "").slice(searchIndex) : "";
          res.statusCode = 302;
          res.setHeader("Location", "/members/" + search);
          res.setHeader("Cache-Control", "no-cache");
          res.end();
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
