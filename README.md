# SMSPM for Raycast

Send SMS, check delivery status, and view your balance from Raycast's
command bar, using [SMSPM](https://smspm.com) — a pay-per-SMS platform with
carrier-direct pricing across 190+ countries.

**Status:** built, linted, type-checked, and tested locally. **Not yet
published to the Raycast Store.** See [Publishing](#publishing-not-yet-done)
below — this one has a real blocker explained there.

---

## What it does

| Command | Mode | What it does |
|---|---|---|
| **Send SMS** | Form | Sends a single SMS to one recipient |
| **Get SMS Status** | Form | Looks up delivery status by message ID |
| **Check SMSPM Balance** | No-view (HUD) | Shows your current balance, `⌘+K → Check SMSPM Balance` |

No "Send Bulk SMS" command — a command-bar launcher isn't a natural fit for
pasting 100 numbers; that use case is better served by the
[Zapier](https://github.com/alesav/smspm-zapier) or
[n8n](https://github.com/alesav/n8n-nodes-smspm) integrations instead. No
inbound-SMS command either — same blocker as every other SMSPM
integration (needs dedicated numbers, not offered yet).

---

## Project structure

```
smspm-raycast/
├── package.json               # extension manifest (commands, preferences, deps)
├── src/
│   ├── smspm-client.ts        # framework-free API client — no @raycast/api
│   │                           dependency, so it's independently testable
│   ├── send-sms.tsx
│   ├── get-sms-status.tsx
│   └── check-balance.tsx
├── assets/extension-icon.png  # 512×512 (generated placeholder, see below)
├── eslint.config.js           # flat config — @raycast/eslint-config 2.x
│                                requires this, .eslintrc.json will not work
└── test/
    └── smspm-client.test.mjs  # 7 node:test + nock tests, no Raycast needed
```

## Local development

```bash
npm install
npx tsc --noEmit                                              # type-check: clean
npm test                                                       # 7 tests, all passing
npx ray lint                                                   # see note below
npx ray build --skip-types -e dist -o dist                     # builds successfully
```

To actually run it inside Raycast, you need the Raycast app installed
(macOS only) and `npx ray develop`.

## Design notes

**Client is framework-free on purpose.** `smspm-client.ts` has zero
dependency on `@raycast/api`, so its request-building and error-parsing
logic can be tested with plain `node:test` + `nock` — no Raycast
installation, no `ray develop`, no macOS-specific tooling required just to
verify the logic that talks to SMSPM is correct. The three `.tsx` command
files are thin wrappers around it.

**Two real environment issues found and fixed, not just assumed away:**
- `@raycast/eslint-config` 2.x ships a flat-config array
  (`module.exports = [...]`), which is incompatible with the legacy
  `.eslintrc.json` format most older Raycast extension tutorials still
  show — using `.eslintrc.json` here threw `TypeError: Converting circular
  structure to JSON` from ESLint's internals. Switched to `eslint.config.js`.
- `@raycast/api` 1.104.x bundles its own `@types/react@19` internally, but
  common Raycast tutorial `package.json` snippets (including the one this
  was originally scaffolded from) still pin `@types/react@18`. That
  mismatch produces confusing `'X' cannot be used as a JSX component` /
  `Type 'bigint' is not assignable to type 'ReactNode'` errors that have
  nothing to do with the component code itself. Fixed by pinning
  `@types/react@^19.0.10` to match what `@raycast/api` actually ships.

**Extension icon:** `assets/extension-icon.png` is a generated placeholder
(cyan rounded square, white speech-bubble glyph) — good enough to pass
`ray lint`'s icon validation, but worth swapping for real SMSPM brand
artwork before submitting to the Store.

## Publishing (not yet done)

**Real blocker, not just an unstarted step:** `ray lint` currently fails
with `Invalid author "alesav". error: 404 - Not found` — the `author`
field in `package.json` has to be a username already registered at
[raycast.com/community](https://raycast.com/community). I left `"alesav"`
as a placeholder; replace it with your actual registered Raycast username
(sign up there first if you don't have one — that's account creation, so I
didn't do it). Every other `ray lint` check (icons, ESLint, Prettier)
already passes cleanly.

Once that's fixed:

1. `npx ray build` to do a full production build
2. `npx ray develop` with the Raycast app installed, to test all three
   commands end-to-end with real SMSPM credentials (I couldn't do this —
   no Raycast app on this machine)
3. Fork [`raycast/extensions`](https://github.com/raycast/extensions),
   copy this repo's contents into a new folder there, and open a PR — see
   their [store submission guide](https://developers.raycast.com/basics/prepare-an-extension-for-store)

## License

MIT — see [LICENSE](LICENSE).

## Related

- [SMSPM](https://smspm.com)
- [SMSPM API docs](https://app.smspm.com/docs)
- [SMSPM gateway for WP-SMS](https://github.com/alesav/smspm-wp-sms-gateway)
- [SMSPM for Zapier](https://github.com/alesav/smspm-zapier)
- [SMSPM community node for n8n](https://github.com/alesav/n8n-nodes-smspm)
- [SMSPM components for Pipedream](https://github.com/alesav/smspm-pipedream)
