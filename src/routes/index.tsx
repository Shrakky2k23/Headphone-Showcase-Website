import { createFileRoute } from "@tanstack/react-router";
import { AeonLanding } from "@/components/aeon/AeonLanding";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "AEON — Feel Every Beat | Premium Wireless Headphones" },
      { name: "description", content: "Immersive sound engineered for the future. AEON premium wireless headphones with adaptive ANC, spatial audio, and 40h battery." },
      { property: "og:title", content: "AEON — Feel Every Beat" },
      { property: "og:description", content: "Premium wireless headphones engineered for the extraordinary." },
      { property: "og:type", content: "website" },
    ],
  }),
});

function Index() {
  return <AeonLanding />;
}
