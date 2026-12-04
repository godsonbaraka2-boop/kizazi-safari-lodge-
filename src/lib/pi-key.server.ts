import { getRequestHeader } from "@tanstack/react-start/server";

/** Hosts registered as the Pi Mainnet app; every other host uses the Testnet key. */
export const PI_MAINNET_HOSTS = ["kizazi-safari-lodge-4sib.vercel.app"];

export function isMainnetHost(host: string | undefined | null): boolean {
  const h = (host ?? "").toLowerCase().split(":")[0].trim();
  return PI_MAINNET_HOSTS.includes(h);
}

/** Picks the Pi server API key for the app that the current request belongs to. */
export function getPiApiKey(): string | undefined {
  let host: string | undefined;
  try {
    host = getRequestHeader("x-forwarded-host") ?? getRequestHeader("host");
  } catch {
    host = undefined;
  }
  return isMainnetHost(host) ? process.env.PI_MAINNET_API_KEY : process.env.PI_API_KEY;
}
