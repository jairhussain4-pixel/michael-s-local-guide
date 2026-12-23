import { createFileRoute } from "@tanstack/react-router";
import { SacredStaticFallback } from "../../components/SacredStaticFallback";

export const Route = createFileRoute("/thrive/seed")({
  head: () => ({
    meta: [{ title: "Your Divine Manifestation Script — Time To Flourish" }],
  }),
  component: SeedPage,
});

function SeedPage() {
  return <SacredStaticFallback htmlPath="/thrive/seed/index.html" />;
}
