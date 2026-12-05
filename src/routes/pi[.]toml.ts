import { createFileRoute } from "@tanstack/react-router";
import { buildPiToml } from "@/lib/pi-toml";

export const Route = createFileRoute("/pi.toml")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(buildPiToml(new URL(request.url).hostname), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store",
          },
        }),
    },
  },
});
