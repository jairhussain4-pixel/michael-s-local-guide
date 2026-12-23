import quizHtml from "../../public/index.html?raw";
import thriveHtml from "../../public/thrive/index.html?raw";
import seedHtml from "../../public/thrive/seed/index.html?raw";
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
};

const FONT_CSS_PATH = "/_external/fonts.googleapis.com/css2__40c5de79";

function htmlResponse(html: string, method: string): Response {
  return new Response(method === "HEAD" ? null : html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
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

  const html = HTML_PAGES[pathname];
  if (!html) {
    return null;
  }

  return htmlResponse(html, request.method);
}
