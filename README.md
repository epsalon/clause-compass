# ClauseCompass

An **Open Agentic Web** (MVP Profile 0.3) Terms-of-Use and AI-Policy Auditor that runs entirely in the visitor's browser with zero server-side code.

- **Live site:** https://epsalon.github.io/clause-compass/
- **Network URL (for peer linking):** `https://epsalon.github.io/clause-compass/clause_compass`
- **Manifest:** `./agent-manifest.json`
- **Network definition:** `./clause_compass.network.json`
- **Action bridge:** `./bridge/action-bridge.html` (shares 3 read-only public actions)

## What It Does

1. **Instant Clause Analyzer (zero AI key needed):** Paste any Terms of Use, EULA, or contest rules to run a deterministic 8-dimension scan (AI & automation, data/IP license, disputes & arbitration, termination, unilateral changes, billing/auto-renewal, liability/indemnity, privacy/data sharing) with SHA-256 fingerprint, grade (`A`–`F`), cited quotes, optional local PII redaction, and a compliance checklist.
2. **Platform Policy Index & Comparator:** Search, filter, and compare 20 major developer, AI, bug-bounty, and hackathon platforms with official live Terms links.
3. **Browser-Local Audit Vault & Peer Interop:** Save dated audit receipts and track checklist items strictly in `localStorage` (`sly_data` deny-by-default across origins). Export (JSON/Markdown) and clear-vault actions require explicit browser confirmation.
4. **Multi-Agent Open Agentic Web Network (`clause_compass`):**
   - `clause_compass_guide` (front agent)
   - `policy_auditor` (grounded policy lookups, comparisons, clause analysis)
   - `compliance_clerk` (local vault & confirmation-gated export/clear)
   - Peer links (consent-gated): [Deadline Desk](https://deadline-desk-agent.pages.dev/) and [Agent Customs](https://montbaga.github.io/agent-customs/)

## Run Locally & Test

Requires Node.js 22+ (zero npm dependencies).

```bash
node --test tests/*.test.mjs
```

## Disclaimer

ClauseCompass provides informational, pattern-based analysis and curated summaries linked to official policy URLs. It does **not** provide legal advice. Always read the live official terms before acting.

## License

MIT License — see [LICENSE](./LICENSE).
The embedded browser runtime under `./runtime/` is copied unmodified from [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web) under `./runtime/LICENSE.txt`.
