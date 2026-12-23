import { createFileRoute } from "@tanstack/react-router";
import { SacredStaticFallback } from "../../components/SacredStaticFallback";

export const Route = createFileRoute("/thrive/")({
  head: () => ({
    meta: [{ title: "TIME TO FLOURISH" }],
  }),
  component: ThrivePage,
});

function ThrivePage() {
  return <SacredStaticFallback htmlPath="/thrive/index.html" />;
}
