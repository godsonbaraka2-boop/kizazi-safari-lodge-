import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Kizazi Safari Lodge" },
      {
        name: "description",
        content:
          "How Kizazi Safari Lodge uses Pi usernames, optional phone numbers, booking and payment records, and visitor analytics.",
      },
      { property: "og:title", content: "Privacy Policy — Kizazi Safari Lodge" },
      {
        property: "og:description",
        content:
          "How Kizazi Safari Lodge uses Pi usernames, optional phone numbers, booking and payment records, and visitor analytics.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-sand-50 text-earth-900 font-sans">
      <header className="bg-earth-900 text-white px-6 py-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="text-sm font-bold uppercase tracking-widest hover:text-savannah transition-colors"
          >
            ← Back to Kizazi Lodge
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-display italic mb-4">
            Privacy Policy
          </h1>
          <p className="text-earth-900/60 text-sm">Kizazi Safari Lodge</p>
          <p className="text-earth-900/60 text-sm mt-2">Last updated: 6 December 2026</p>
        </div>

        <section className="prose prose-earth max-w-none space-y-8 text-lg leading-relaxed mb-12">
          <p>
            This policy explains how Kizazi Safari Lodge in Tanzania handles information when you sign in with Pi, book a stay, order food, make a payment, or receive a reward.
          </p>

          <div>
            <h2 className="text-xl font-bold mb-4">Information we collect</h2>
            <ul className="list-disc pl-6 space-y-3">
              <li><strong>Pi account:</strong> your authenticated Pi username and unique Pi user identifier. The room booking form uses your Pi username automatically; it does not ask you to type your full name.</li>
              <li><strong>Booking details:</strong> room type, check-in and check-out dates, number of guests, booking code, status, and any special requests or notes you choose to provide. Please avoid including sensitive information that is not needed for your stay.</li>
              <li><strong>Optional phone number:</strong> you can book without providing a phone number. If you provide one, we use it for stay-related contact, such as airport-transfer arrangements, not for marketing.</li>
              <li><strong>Food orders:</strong> your authenticated Pi username, used automatically without asking you to enter a name; whether you are a walk-in or staying guest; your selected room if staying; food items, quantities, and order status.</li>
              <li><strong>Pi payments and rewards:</strong> amounts, payment identifiers, blockchain transaction identifiers, verification status, and related booking or order details. Where you grant Pi wallet-address permission, we check that permission to support admin-issued rewards and use the recipient account and transaction information needed to deliver and audit them.</li>
            </ul>
            <p className="mt-4">We do not ask for an email address in the booking form. We never ask guests for their Pi password, wallet passphrase, or private key. If you email or message us voluntarily, we receive your contact details and the contents of your message.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">How we use information</h2>
            <p>We use these details to verify your Pi account and payments, manage reservations and food orders, arrange requested services, provide receipts and support, administer rewards, and prevent fraud or duplicate transactions. We do not sell your personal information or use your booking phone number for marketing.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Who receives information</h2>
            <p>Authorized lodge administrators can access the booking, order, verified-user, and reward information needed to operate these services. Our database and hosting providers, including Lovable Cloud and Vercel, process information to store records and run the app. Pi Network processes sign-in, permission requests, and payments; payment requests can include booking or order metadata. Blockchain transactions are public and cannot be erased by us.</p>
            <p className="mt-4">When you choose to send a receipt or contact us through WhatsApp, the details included in that message go to WhatsApp and its recipient. Email messages are handled by your email provider and our email provider. The location map is embedded from OpenStreetMap; loading it sends a request to OpenStreetMap, which can receive your IP address and browser information. These providers handle information under their own privacy policies.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Visitor analytics</h2>
            <p>On our Lovable-hosted published site, Lovable's analytics uses no cookies, stores nothing on your device, does not keep IP addresses, and does not identify visitors. It records pages visited, where visitors came from, country, browser, operating system and device type, time on page, page-load speed, errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.</p>
            <p className="mt-4">We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
            <p className="mt-4">Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-savannah underline hover:text-savannah-dark">Lovable's privacy policy</a> explains how it handles it.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Cookies and browser storage</h2>
            <p>On our Lovable-hosted site, our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
            <p className="mt-4">The app saves your language preference, a display copy of your Pi username and user identifier, a dismissed Testnet notice, and a promotional code when you use the corresponding features in your browser's local storage. Pi access tokens are kept in memory, not in this saved profile. Signing out removes the saved Pi profile; you can clear other saved preferences through your browser settings. Pi Network and embedded services may use their own cookies or storage when you interact with them.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Security and retention</h2>
            <p>We use backend payment verification and restricted administrative access to protect operational records. No online system can guarantee absolute security. We retain booking, order, account, and reward records as needed to provide services, resolve disputes, prevent fraud, and meet applicable record-keeping obligations. Browser preferences remain until you clear them or the app removes them. Public blockchain records have their own permanent retention.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Children</h2>
            <p>Our services are intended for adults making travel arrangements. We do not knowingly collect personal information from children. If you believe a child has provided information to us, contact us and we will delete it where we are allowed to.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Your choices and requests</h2>
            <p>You can leave the booking phone number and notes blank, decline Pi permissions, and choose not to send a WhatsApp receipt. Declining permissions required for sign-in, payments, or rewards may prevent those features from working. You can contact us to request access to, correction of, or deletion of your information. We may need to verify your identity and retain records required for legal obligations, payment reconciliation, or fraud prevention; we cannot delete blockchain transactions.</p>
            <p className="mt-4">For privacy questions or requests, contact the developer below. We will update this policy when our data practices change.</p>
          </div>
        </section>

        <div className="border-t border-earth-900/10 pt-10">
          <h2 className="text-xl font-bold mb-4">Contact Developer</h2>
          <div className="space-y-2 text-sm text-earth-900/70">
            <p>
              Email: {" "}
              <a
                href="mailto:godsonbaraka2@gmail.com"
                className="text-savannah underline hover:text-savannah-dark"
              >
                godsonbaraka2@gmail.com
              </a>
            </p>
            <p>
              Phone: {" "}
              <a
                href="tel:+255654617865"
                className="text-savannah underline hover:text-savannah-dark"
              >
                +255 654 617 865
              </a>
              {" · "}
              <a href="https://wa.me/255654617865" target="_blank" rel="noopener noreferrer" className="text-savannah underline hover:text-savannah-dark">WhatsApp</a>
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-earth-900 text-white px-6 py-8">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-white/30 tracking-widest uppercase">
          <p>© {new Date().getFullYear()} Kizazi Safari Lodge · Tanzania</p>
          <a
            href="https://github.com/godsonbaraka2-boop/kizazi-safari-lodge-"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white/60 transition-colors"
          >
            Source code managed on Lovable platform
          </a>
        </div>
      </footer>
    </div>
  );
}
