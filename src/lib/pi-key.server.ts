import { getRequestHeader } from "@tanstack/react-start/server";
import { isMainnetHost } from "./pi-app-config";

/** Picks the Pi server API key for the app that the current request belongs to. */
export function getPiApiKey(): string | undefined {
  let host: string | undefined;
  try {
    host = getRequestHeader("x-forwarded-host") ?? getRequestHeader("host");
  } catch {
    host = undefined;
  }
  return isMainnetHost(host) ? process.env["PI_MAINNET_API_KEY"] : process.env["PI_API_KEY"];
}
