import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches a page for /thrive/seed instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/thrive/seed");

    expect(matches.at(-1)?.routeId).toBe("/thrive/seed");
  });

  it("matches privacy and terms routes from the downloaded site", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/ttf-privacy").at(-1)?.routeId).toBe("/ttf-privacy");
    expect(router.matchRoutes("/ttf-terms").at(-1)?.routeId).toBe("/ttf-terms");
  });
});
