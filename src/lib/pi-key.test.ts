import { describe, expect, it } from "vitest";
import { getPiValidationKey, isMainnetHost } from "./pi-app-config";

describe("Pi key selection", () => {
  it("uses Mainnet only on the Mainnet domain", () => {
    expect(isMainnetHost("kizazi-safari-lodge-4sib.vercel.app")).toBe(true);
    expect(isMainnetHost("kizazi-safari-lodge.vercel.app")).toBe(false);
    expect(isMainnetHost("kizazilodgeuqc0446.pinet.com")).toBe(false);
  });
  it("serves the supplied Mainnet validation key", () => {
    expect(getPiValidationKey("kizazi-safari-lodge-4sib.vercel.app")).toBe(
      "7d6855bf1765d33a5714f2ce4367cc51da8a4f43a276db00f941a34730b6fca40e6422028a2ebb5094c0e13d1e8f00bef4ca634ff4bf1c9a9c9df2d596b8c11f",
    );
  });
  it("preserves the existing Testnet validation key", () => {
    for (const host of ["kizazi-safari-lodge.vercel.app", "kizazilodgeuqc0446.pinet.com"]) {
      expect(getPiValidationKey(host)).toBe(
        "ad9a2138c79142e52736ebb4ee883c9fcfa46a757819e90b26f5c19145e4360a844d3226fb446edb57acdc1ae12e839368dd35984895792e3d176a38485a0080",
      );
    }
  });
});
