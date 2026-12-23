import { createFileRoute } from "@tanstack/react-router";
import { SacredStaticFallback } from "../components/SacredStaticFallback";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "TIME TO FLOURISH" }],
  }),
  component: HomePage,
});

function HomePage() {
  return <SacredStaticFallback htmlPath="/index.html" />;
}
