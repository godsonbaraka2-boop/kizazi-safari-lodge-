import { describe, expect, it } from "vitest";
import { isMainnetHost } from "./pi-key.server";

describe("Pi key selection", () => {
  it("uses Mainnet only on the Mainnet domain", () => {
    expect(isMainnetHost("kizazi-safari-lodge-4sib.vercel.app")).toBe(true);
    expect(isMainnetHost("kizazi-safari-lodge.vercel.app")).toBe(false);
    expect(isMainnetHost("kizazilodgeuqc0446.pinet.com")).toBe(false);
  });
});
