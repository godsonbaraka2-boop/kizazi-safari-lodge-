import { createFileRoute } from "@tanstack/react-router";
import { getPiValidationKey } from "@/lib/pi-app-config";

export const Route = createFileRoute("/validation-key.txt")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(getPiValidationKey(new URL(request.url).hostname), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" },
        }),
    },
  },
});
