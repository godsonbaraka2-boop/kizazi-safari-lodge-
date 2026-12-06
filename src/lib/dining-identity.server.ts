import { verifyPiIdentity } from "./pi-identity.server";
import { verifyPiPayment } from "./pi-verify.server";

/** Derive the kitchen name from Pi, never from guest-entered details. */
export async function verifyDiningIdentity(accessToken: string, paymentId: string, amount: number) {
  const identity = await verifyPiIdentity(accessToken);
  const payment = await verifyPiPayment(paymentId, amount, identity.uid);
  if (!payment.ok) return payment;
  return { ok: true as const, guestName: `@${identity.username}`, txid: payment.txid };
}