import { afterEach, describe, expect, it, vi } from "vitest";
import { diningDetailsSchema } from "./dining-details";
import { verifyDiningIdentity } from "./dining-identity.server";

vi.mock("./pi-key.server", () => ({ getPiApiKey: () => "test-only-key" }));
afterEach(() => vi.unstubAllGlobals());

function mockPi(owner = "pi-owner", direction = "user_to_app") {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ uid: "pi-owner", username: "pioneer" })))
    .mockResolvedValueOnce(new Response(JSON.stringify({
      user_uid: owner, direction, amount: 1,
      status: { transaction_verified: true, developer_completed: true },
      transaction: { txid: "verified-tx" },
    }))));
}

describe("automatic food-order identity", () => {
  it("requires no typed name and discards a substituted name", () => {
    expect(diningDetailsSchema.parse({ guestRoom: "Walk-in", quantity: 1, guestName: "Forged name" }))
      .toEqual({ guestRoom: "Walk-in", quantity: 1 });
  });
  it("uses the Pi-verified username for the kitchen order", async () => {
    mockPi();
    expect(await verifyDiningIdentity("test-token", "payment", 1))
      .toEqual({ ok: true, guestName: "@pioneer", txid: "verified-tx" });
  });
  it("rejects another user's payment", async () => {
    mockPi("someone-else");
    expect((await verifyDiningIdentity("test-token", "payment", 1)).ok).toBe(false);
  });
  it("rejects a payout as a food payment", async () => {
    mockPi("pi-owner", "app_to_user");
    expect((await verifyDiningIdentity("test-token", "payment", 1)).ok).toBe(false);
  });
  it("does not accept an unverified sign-in", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 401 })));
    await expect(verifyDiningIdentity("invalid", "payment", 1)).rejects.toThrow("Please sign in with Pi again.");
  });
});