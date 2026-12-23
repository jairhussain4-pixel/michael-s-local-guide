import { createFileRoute } from "@tanstack/react-router";
import { SacredStaticFallback } from "../components/SacredStaticFallback";

export const Route = createFileRoute("/ttf-terms")({
  head: () => ({
    meta: [{ title: "Terms of Use" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return <SacredStaticFallback htmlPath="/ttf-terms/index.html" />;
}
