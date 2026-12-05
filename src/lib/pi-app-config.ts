/** Public Pi app registration details, shared by browser checks and server handlers. */
export const PI_MAINNET_HOSTS = ["kizazi-safari-lodge-4sib.vercel.app"];

export function isMainnetHost(host: string | undefined | null): boolean {
  const hostname = (host ?? "").trim().toLowerCase().split(":")[0] ?? "";
  return PI_MAINNET_HOSTS.includes(hostname);
}

const MAINNET_VALIDATION_KEY =
  "7d6855bf1765d33a5714f2ce4367cc51da8a4f43a276db00f941a34730b6fca40e6422028a2ebb5094c0e13d1e8f00bef4ca634ff4bf1c9a9c9df2d596b8c11f";
const TESTNET_VALIDATION_KEY =
  "ad9a2138c79142e52736ebb4ee883c9fcfa46a757819e90b26f5c19145e4360a844d3226fb446edb57acdc1ae12e839368dd35984895792e3d176a38485a0080";

export function getPiValidationKey(host: string): string {
  return isMainnetHost(host) ? MAINNET_VALIDATION_KEY : TESTNET_VALIDATION_KEY;
}