# Open Agentic Web Challenge — Submission Checklist

- **Challenge:** The Open Agentic Web Challenge (`https://cognizant-agenticweb.devpost.com/`)
- **Prize Pool:** $10,000 USD cash ($5,000 1st / $3,000 2nd / $2,000 3rd) + Mozilla Otari credits
- **Deadline:** January 11, 2027, 8:00 AM PT (16:00 UTC)
- **Eligibility:** Open globally to adults (age of majority), free to enter, open-source MIT license

## Live Deployed URLs

| Item | URL |
| --- | --- |
| Live App (Site URL) | `https://epsalon.github.io/clause-compass/` |
| Peer Network URL | `https://epsalon.github.io/clause-compass/clause_compass` |
| Public GitHub Repo | `https://github.com/epsalon/clause-compass` |
| Agent Manifest | `https://epsalon.github.io/clause-compass/agent-manifest.json` |
| Well-Known Manifest | `https://epsalon.github.io/clause-compass/.well-known/agent-manifest.json` |
| Resolved Network JSON | `https://epsalon.github.io/clause-compass/clause_compass.network.json` |
| Action Bridge | `https://epsalon.github.io/clause-compass/bridge/action-bridge.html` |

## Automated Verification Completed (2026-12-30)

- **Node unit tests (`node --test tests/*.test.mjs`):** 9/9 passed (0 failures).
- **Live HTTPS + CORS check:** `HTTP/2 200` and `access-control-allow-origin: *` verified on `/`, `agent-manifest.json`, `.well-known/agent-manifest.json`, `clause_compass.network.json`, `bridge/action-bridge.html`, and `bridge/bridge-actions.js`.
- **Official Stage 1 Conformance Check (`conformance/check_site.mjs https://epsalon.github.io/clause-compass/ --scripted-only`):**
  - **Result: `PASS`** (0 FAILs, 0 WARNs)
  - Passed: `S1`, `S2`, `M1`–`M5`, `L1`, `N1`–`N12`, `F1`, `R1`, `P1`, `P3`, `P4`, `P5`, `P6`
  - Skipped by flag: `P2` (real LLM request requires your own BYOK key — you can run it anytime with `CONFORMANCE_OTARI_API_KEY=<key> node conformance/check_site.mjs https://epsalon.github.io/clause-compass/`).

## Factual Summary (reference notes for writing your own Devpost text)

- Zero-dependency static web app implementing Open Agentic Web MVP Profile 0.3 (`runtime/` copied unmodified from `cognizant-ai-labs/agentic-web`).
- Zero-key instant Clause Analyzer scanning 8 risk dimensions (AI & automation, data/IP license, disputes/arbitration, termination, unilateral changes, billing/auto-renewal, liability/indemnity, privacy/data sharing) with SHA-256 fingerprint, grade (`A`–`F`), exact clause quotes, and local PII redaction.
- Curated index and side-by-side comparator for 20 developer, AI, bug-bounty, and hackathon platforms with official live Terms links.
- 3-agent network (`clause_compass_guide`, `policy_auditor`, `compliance_clerk`) with deny-by-default `sly_data`, 9 registered site actions (2 confirmation-gated irreversible: `export_compliance_report` and `clear_audit_vault`), and 3 public read-only actions exposed via `bridge/bridge-actions.js`.
- Consent-gated peer links to Deadline Desk (`https://deadline-desk-agent.pages.dev/deadline_desk`) and Agent Customs (`https://montbaga.github.io/agent-customs/agent_customs`).

## Manual Steps Required by Challenge Rules

1. **Write the Devpost project description in your own words** (challenge rules prohibit AI-generated narrative text for the project explanation).
2. **Record and upload a demo video (< 2 minutes)** publicly on YouTube showing:
   - Zero-key Clause Analyzer + PII redaction + SHA-256 fingerprint on a sample ToS.
   - Policy Index filter & side-by-side comparator (e.g., GitHub vs Wordfence).
   - Saving an audit to the local vault & checking off a compliance item.
   - Assistant chat with a BYOK key showing a confirmation dialog (`clear_audit_vault` or `export_compliance_report`) and a peer consent card (Deadline Desk or Agent Customs).
3. **(Optional) Verify `P2` with a real API key** (e.g. free Mozilla Otari hackathon credits):
   ```bash
   CONFORMANCE_OTARI_API_KEY=<your-key> node conformance/check_site.mjs https://epsalon.github.io/clause-compass/
   ```
4. **Submit on Devpost** at `https://cognizant-agenticweb.devpost.com/` before **January 11, 2027, 8:00 AM PT**.
5. **(Optional) Add to the official directory:** open a PR to `cognizant-ai-labs/agentic-web` (`docs/agentic_websites.md`) adding:
   ```markdown
   |https://epsalon.github.io/clause-compass/|ClauseCompass| Deterministic 8-dimension Terms-of-Use & AI-policy auditor with SHA-256 receipts, local PII redaction, 20-platform index/comparator, browser-local audit vault, and consent-gated links to Deadline Desk and Agent Customs. Callable by peers: bridge shares three public read actions.| Alon Altman | [Link](https://epsalon.github.io/clause-compass/clause_compass.network.json) |
   ```
