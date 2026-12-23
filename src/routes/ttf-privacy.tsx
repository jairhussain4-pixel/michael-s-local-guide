import { createFileRoute } from "@tanstack/react-router";
import { SacredStaticFallback } from "../components/SacredStaticFallback";

export const Route = createFileRoute("/ttf-privacy")({
  head: () => ({
    meta: [{ title: "Privacy Policy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <SacredStaticFallback htmlPath="/ttf-privacy/index.html" />;
}
