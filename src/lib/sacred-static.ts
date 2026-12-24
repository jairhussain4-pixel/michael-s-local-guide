import { closeSync, existsSync, openSync, readSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";

import quizHtml from "../../public/index.html?raw";
import thriveHtml from "../../public/thrive/index.html?raw";
import seedHtml from "../../public/thrive/seed/index.html?raw";
import membersHtml from "../../public/members/index.html?raw";
import privacyHtml from "../../public/ttf-privacy/index.html?raw";
import termsHtml from "../../public/ttf-terms/index.html?raw";
import vozIndexHtml from "../../public/thrive/media/voz/index.html?raw";
import fontCss from "../../public/_external/fonts.googleapis.com/css2__40c5de79?raw";

const HTML_PAGES: Record<string, string> = {
  "/": quizHtml,
  "/index.html": quizHtml,
  "/thrive": thriveHtml,
  "/thrive/": thriveHtml,
  "/thrive/index.html": thriveHtml,
  "/thrive/seed": seedHtml,
  "/thrive/seed/": seedHtml,
  "/thrive/seed/index.html": seedHtml,
  "/ttf-privacy": privacyHtml,
  "/ttf-privacy/": privacyHtml,
  "/ttf-privacy/index.html": privacyHtml,
  "/ttf-terms": termsHtml,
  "/ttf-terms/": termsHtml,
  "/ttf-terms/index.html": termsHtml,
  "/thrive/media/voz": vozIndexHtml,
  "/thrive/media/voz/": vozIndexHtml,
  "/thrive/media/voz/index.html": vozIndexHtml,
  "/members": membersHtml,
  "/members/": membersHtml,
  "/members/index.html": membersHtml,
};

const FONT_CSS_PATH = "/_external/fonts.googleapis.com/css2__40c5de79";

const MEDIA_TYPES: Record<string, string> = {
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

function htmlResponse(html: string, method: string): Response {
  return new Response(method === "HEAD" ? null : html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}

function publicRoots(): string[] {
  return [
    resolve(process.cwd(), "public"),
    resolve(process.cwd(), ".output/public"),
    resolve(process.cwd(), "dist/client"),
    resolve(process.cwd(), "dist"),
  ];
}

function mediaTypeFor(pathname: string): string | null {
  const lower = pathname.toLowerCase();
  const dot = lower.lastIndexOf(".");
  if (dot < 0) return null;
  return MEDIA_TYPES[lower.slice(dot)] ?? null;
}

function resolvePublicFile(pathname: string): string | null {
  if (!pathname.startsWith("/thrive/media/") && !pathname.startsWith("/members/")) return null;
  if (pathname.includes("..")) return null;
  const relative = pathname.replace(/^\/+/, "");
  for (const root of publicRoots()) {
    const full = resolve(root, relative);
    if (full !== root && !full.startsWith(root + sep)) continue;
    try {
      if (existsSync(full) && statSync(full).isFile()) return full;
    } catch {
      // File APIs are unavailable in some runtimes; fall through to the next root.
    }
  }
  return null;
}

function parseRange(header: string | null, size: number): { start: number; end: number } | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const start = match[1] === "" ? NaN : Number(match[1]);
  const end = match[2] === "" ? NaN : Number(match[2]);
  if (Number.isNaN(start) && Number.isNaN(end)) return null;
  if (Number.isNaN(start)) {
    const suffix = end;
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }
  const rangeEnd = Number.isNaN(end) ? size - 1 : end;
  if (start < 0 || start >= size || rangeEnd < start) return null;
  return { start, end: Math.min(rangeEnd, size - 1) };
}

function readFileSlice(path: string, start: number, end: number): Uint8Array {
  const length = end - start + 1;
  const buf = Buffer.alloc(length);
  const fd = openSync(path, "r");
  try {
    readSync(fd, buf, 0, length, start);
  } finally {
    closeSync(fd);
  }
  return buf;
}

function servePublicMedia(request: Request, pathname: string): Response | null {
  const contentType = mediaTypeFor(pathname);
  if (!contentType) return null;
  const filePath = resolvePublicFile(pathname);
  if (!filePath) return null;

  try {
    const size = statSync(filePath).size;
    const range = parseRange(request.headers.get("range"), size);
    const headers = new Headers({
      "content-type": contentType,
      "accept-ranges": "bytes",
      "cache-control": "public, max-age=3600",
    });

    if (range) {
      const body =
        request.method === "HEAD" ? null : readFileSlice(filePath, range.start, range.end);
      headers.set("content-range", `bytes ${range.start}-${range.end}/${size}`);
      headers.set("content-length", String(range.end - range.start + 1));
      return new Response(body, { status: 206, headers });
    }

    headers.set("content-length", String(size));
    const body = request.method === "HEAD" ? null : readFileSlice(filePath, 0, size - 1);
    return new Response(body, { status: 200, headers });
  } catch {
    return null;
  }
}

export function serveSacredStatic(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }

  const pathname = new URL(request.url).pathname;

  if (pathname === FONT_CSS_PATH) {
    return new Response(request.method === "HEAD" ? null : fontCss, {
      status: 200,
      headers: {
        "content-type": "text/css; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }

  const media = servePublicMedia(request, pathname);
  if (media) return media;

  if (pathname === "/members") {
    return new Response(null, {
      status: 302,
      headers: { location: "/members/" + new URL(request.url).search, "cache-control": "no-cache" },
    });
  }

  const html = HTML_PAGES[pathname];
  if (!html) {
    return null;
  }

  return htmlResponse(html, request.method);
}
