import { describe, expect, it } from "vitest";
import { handlePiWellKnown } from "./pi-well-known";

const TESTNET_HOST = "kizazi-safari-lodge.vercel.app";
const MAINNET_HOST = "kizazi-safari-lodge-4sib.vercel.app";
const TESTNET_KEY =
  "ad9a2138c79142e52736ebb4ee883c9fcfa46a757819e90b26f5c19145e4360a844d3226fb446edb57acdc1ae12e839368dd35984895792e3d176a38485a0080";
const MAINNET_KEY =
  "7d6855bf1765d33a5714f2ce4367cc51da8a4f43a276db00f941a34730b6fca40e6422028a2ebb5094c0e13d1e8f00bef4ca634ff4bf1c9a9c9df2d596b8c11f";

function fetchWellKnown(host: string, pathname: string) {
  const request = new Request(`https://${host}${pathname}`, {
    headers: { "x-forwarded-host": host },
  });
  const response = handlePiWellKnown(request);
  if (!response) throw new Error(`no response for ${pathname} on ${host}`);
  return response;
}

describe("Pi well-known metadata files", () => {
  it("serves Testnet metadata to the Testnet app", async () => {
    const toml = await fetchWellKnown(TESTNET_HOST, "/.well-known/pi.toml").text();
    expect(toml).toContain('NETWORK_PASSPHRASE="Pi Testnet"');
    expect(toml).toContain("https://api.testnet.minepi.com");
    expect(toml).toContain(`ORG_URL="https://${TESTNET_HOST}"`);
    expect(toml).toContain(
      'issuer="GBFZSQ2RJ62K4CW7ZFMYXY5TVSMBBGVAR6GLTVHYOQHJ43V4ZUOZME3O"',
    );
    expect(toml).not.toContain("Pi Mainnet");
    expect(toml).not.toContain("api.mainnet.minepi.com");
  });

  it("serves Mainnet metadata to the Mainnet app", async () => {
    const toml = await fetchWellKnown(MAINNET_HOST, "/.well-known/pi.toml").text();
    expect(toml).toContain('NETWORK_PASSPHRASE="Pi Mainnet"');
    expect(toml).toContain("https://api.mainnet.minepi.com");
    expect(toml).toContain(`ORG_URL="https://${MAINNET_HOST}"`);
    expect(toml).not.toContain("Pi Testnet");
  });

  it("serves each app's own validation key", async () => {
    expect(
      await fetchWellKnown(TESTNET_HOST, "/.well-known/validation-key.txt").text(),
    ).toBe(TESTNET_KEY);
    expect(
      await fetchWellKnown(MAINNET_HOST, "/.well-known/validation-key.txt").text(),
    ).toBe(MAINNET_KEY);
  });

  it("does not answer other paths", () => {
    expect(
      handlePiWellKnown(new Request(`https://${TESTNET_HOST}/.well-known/other.txt`)),
    ).toBeNull();
    expect(handlePiWellKnown(new Request(`https://${TESTNET_HOST}/pi.toml`))).toBeNull();
  });
});
