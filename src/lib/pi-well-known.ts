import { getPiValidationKey } from "./pi-app-config";
import { buildPiToml } from "./pi-toml";

/**
 * Pi's metadata scanner reads /.well-known/pi.toml and
 * /.well-known/validation-key.txt from the app's home domain to fill the
 * app "Details" card. Those paths cannot be TanStack file routes (the route
 * generator skips dot-prefixed folders), so src/server.ts answers them here
 * before the router runs.
 *
 * Testnet and Mainnet are separate Pi apps, so both files are built from the
 * host that is actually serving the request.
 */
const WELL_KNOWN_PI_TOML = "/.well-known/pi.toml";
const WELL_KNOWN_VALIDATION_KEY = "/.well-known/validation-key.txt";

/** Host of the incoming request, honouring the proxy header Vercel sets. */
export function requestHost(request: Request): string {
  const header =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const first = (header.split(",")[0] ?? "").trim().toLowerCase();
  const host = first.split(":")[0] ?? "";
  return host || new URL(request.url).hostname;
}

/** Response for Pi's well-known files, or null when the path is unrelated. */
export function handlePiWellKnown(request: Request): Response | null {
  const pathname = new URL(request.url).pathname;
  const host = requestHost(request);
  const body =
    pathname === WELL_KNOWN_PI_TOML
      ? buildPiToml(host)
      : pathname === WELL_KNOWN_VALIDATION_KEY
        ? getPiValidationKey(host)
        : null;

  if (body === null) return null;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
  });
}
