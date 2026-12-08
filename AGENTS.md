<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use `react-phone-number-input` for guest phone capture so bookings are validated and stored in international E.164 format.
- Prices live in src/lib/prices.ts and are enforced server-side (payment approval + save); never trust amounts from the browser.
- Admin passcode checks go through src/lib/admin-auth.server.ts (constant-time compare + DB-backed rate limit).
- Kitchen orders are readable only via passcode-protected server functions; no public table access.
- Food checkout never accepts a typed guest name; dining-identity.server.ts derives it from Pi authentication and matches the completed payment owner before saving, preventing substituted identities.
- Pi approval/completion verify the bearer with Pi and match the payment owner; browser tokens stay in memory to prevent trusting cached identity.
- Verified Pi identities and reward history are backend-only; reward payouts require admin verification, a dedicated app wallet, explicit Testnet checks, a globally serialized durable record, and identical-XDR reconciliation to avoid duplicate transfers.
- After each Vercel deploy, explicitly alias only its intended app domain: use kizazi-safari-lodge-4sib.vercel.app for Mainnet and kizazi-safari-lodge.vercel.app for Testnet; unrelated app aliases must stay unchanged because they use separate Pi registrations.
- Reward creation releases its global lock only on explicit Pi wallet-permission rejection; ambiguous results stay in review, and historical recipient identities require a completed Pi payment with a matching transaction, never a guest-entered name.
- Pi API key is chosen per request host in src/lib/pi-key.server.ts: Mainnet hosts use PI_MAINNET_API_KEY, all others PI_API_KEY; rewards stay on the Testnet key. Why: Testnet and Mainnet Pi apps have separate keys and domains.
- Keep public Pi host registration and validation keys in src/lib/pi-app-config.ts, shared by domain checks and the validation route, so Mainnet verification does not invalidate Testnet.
- Answer /.well-known/pi.toml and /.well-known/validation-key.txt per request host in src/server.ts (dot-prefixed folders can't become file routes, and static copies would serve one network's values to both Pi apps); never restore static copies under public/.well-known.
- Keep `/privacy` as a permanent route redirect to `/privacy-policy` so shared privacy links remain usable without duplicating policy content.
- Images the app serves must be real files under src/assets imported directly (Vite bundles them); a .asset.json pointer resolves to a /__l5e/ URL that only exists in the preview and 404s on Vercel.
