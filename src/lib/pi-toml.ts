import { isMainnetHost } from "./pi-app-config";

/**
 * pi.toml is the metadata file Pi's servers read from the app's domain
 * (both /pi.toml and /.well-known/pi.toml). It fills the app "Details"
 * card in Pi Browser / Developer Portal and lets Pi Wallet list KST.
 *
 * Values must match the network the app is actually running on, otherwise
 * Pi's scan fails and the details card shows "Not Available".
 */

/** KST issuer account on Pi Testnet (verified against the Pi ledger). */
export const KST_ISSUER = "GBFZSQ2RJ62K4CW7ZFMYXY5TVSMBBGVAR6GLTVHYOQHJ43V4ZUOZME3O";

const ORG_NAME = "Kizazi Safari Lodge";
const ORG_EMAIL = "godsonbaraka2@gmail.com";
const ORG_PHONE = "+255654617865";
const ORG_REPOSITORY = "https://github.com/godsonbaraka2-boop/kizazi-safari-lodge-";
const ORG_DESCRIPTION =
  "Safari lodge in Tanzania - Book rooms, dining and safari tours with Pi";

export function buildPiToml(host: string): string {
  const base = `https://${host}`;
  const mainnet = isMainnetHost(host);

  const lines = [
    'VERSION="2.0.0"',
    `NETWORK_PASSPHRASE="${mainnet ? "Pi Mainnet" : "Pi Testnet"}"`,
    `HORIZON_URL="${mainnet ? "https://api.mainnet.minepi.com" : "https://api.testnet.minepi.com"}"`,
    "",
    "[DOCUMENTATION]",
    `ORG_NAME="${ORG_NAME}"`,
    `ORG_URL="${base}"`,
    `ORG_LOGO="${base}/logo.png"`,
    `ORG_DESCRIPTION="${ORG_DESCRIPTION}"`,
    `ORG_OFFICIAL_EMAIL="${ORG_EMAIL}"`,
    `ORG_PRIVACY_POLICY_URL="${base}/privacy-policy"`,
    `ORG_TERMS_URL="${base}/terms"`,
    `ORG_TERMS_OF_SERVICE_URL="${base}/terms"`,
    `ORG_REPOSITORY_URL="${ORG_REPOSITORY}"`,
    `ORG_CONTACT_EMAIL="${ORG_EMAIL}"`,
    `ORG_SUPPORT_EMAIL="${ORG_EMAIL}"`,
    `ORG_CONTACT_PHONE="${ORG_PHONE}"`,
    `ORG_PHONE_NUMBER="${ORG_PHONE}"`,
  ];

  // KST is minted on Pi Testnet only, so it is declared on Testnet hosts.
  if (!mainnet) {
    lines.push(
      "",
      "[[CURRENCIES]]",
      'code="KST"',
      `issuer="${KST_ISSUER}"`,
      'name="Kizazi Safari Token"',
      'desc="Utility token of Kizazi Safari Lodge"',
      `image="${base}/logo.png"`,
      'conditions="Fixed supply 1,000,000,000 KST"',
      "fixed_number=1000000000",
      "is_asset_anchored=false",
      'status="live"',
    );
  }

  return `${lines.join("\n")}\n`;
}
