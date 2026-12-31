// Curated, public policy reference index for ClauseCompass.
// All entries are informational summaries linked to each platform's official Terms URL.
// Always verify against the live official document before acting; this is not legal advice.

export const POLICY_LEVELS = {
  permitted: {
    label: "AI Permitted",
    rank: 1,
    summary: "AI or automated tooling is generally permitted within standard rate limits and acceptable-use rules.",
  },
  permitted_with_disclosure: {
    label: "Disclosure / Validation Required",
    rank: 2,
    summary: "AI assistance is allowed, typically requiring human verification, attribution/disclosure, or explicit working proof.",
  },
  restricted: {
    label: "Restricted",
    rank: 3,
    summary: "Automated access, scraping, or AI-generated content is tightly restricted by API rules, licensing, or per-event policy.",
  },
  prohibited: {
    label: "Prohibited / High Restriction",
    rank: 4,
    summary: "Unauthorized scraping, bulk automation, or unverified automated submissions are explicitly barred or penalized.",
  },
};

export const SERVICES = [
  {
    id: "github",
    name: "GitHub",
    category: "Developer Platform",
    officialTermsUrl: "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "Official API/gh CLI automation is allowed within rate limits. Scraping outside sanctioned APIs is restricted; security reports require human-verified PoCs.",
    keyObligations: [
      "Respect REST/GraphQL API rate limits and secondary abuse limits.",
      "Do not scrape public pages to bypass API controls or privacy boundaries.",
      "Security bug bounty submissions must be manually validated with reproducible impact.",
    ],
    redFlags: [
      "Automated bulk spam PRs, issues, or unverified AI reports can lead to account suspension.",
      "Terms allow hosting license grant needed to operate, fork, and display public repos.",
    ],
    dataRightsSummary: "You retain ownership of code you upload; you grant GitHub a license to store, parse, display, and allow authorized forks.",
    disputeSummary: "U.S. federal/state law (California) venue provisions; check Enterprise vs Free terms for arbitration details.",
    sampleClauseExcerpt: "Automated access must use sanctioned APIs within documented rate limits. Excessively automated requests, unauthorized scraping, or spam activity may result in suspension. You retain ownership of Your Content while granting the platform the rights necessary to serve and display it.",
  },
  {
    id: "hackerone",
    name: "HackerOne",
    category: "Bug Bounty",
    officialTermsUrl: "https://www.hackerone.com/policies/code-of-conduct",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "Permits responsible AI-assisted research under its Code of Conduct; researchers stay fully accountable and must manually verify every finding.",
    keyObligations: [
      "Personally validate all AI-generated leads and proofs of concept before submission.",
      "Respect program scope, request rate limits, and safe-harbor rules.",
      "Do not embed prompt injections targeting automated triage systems.",
    ],
    redFlags: [
      "Unverified raw scanner/LLM outputs ('AI slop') and inflated severities trigger reputation penalties or bans.",
    ],
    dataRightsSummary: "Reports are confidential until coordinated disclosure; program rules govern public write-ups.",
    disputeSummary: "Mediation and program-specific scope decisions govern bounty determinations.",
    sampleClauseExcerpt: "Researchers may use AI tools to assist with reconnaissance, analysis, PoC development, and report writing. Researchers remain fully accountable for accuracy and must personally verify every submitted finding. Automated tools must respect scope and rate limits and must not degrade service availability.",
  },
  {
    id: "wordfence",
    name: "Wordfence Bug Bounty",
    category: "Bug Bounty",
    officialTermsUrl: "https://www.wordfence.com/threat-intel/bug-bounty-program/terms-and-conditions/",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "AI-assisted research is allowed ONLY with mandatory disclosure on submission and manual verification of the vulnerability. Fully automated submission is banned.",
    keyObligations: [
      "Accurately disclose any AI tool used during research or report drafting.",
      "Manually verify every finding in a live/local environment prior to submission.",
      "Meet active-install minimums for the vulnerability class and researcher tier.",
    ],
    redFlags: [
      "Non-disclosure of AI usage or automated mass-submission results in permanent ban and forfeited rewards.",
      "High out-of-scope or rejected report volume triggers automatic throttling.",
    ],
    dataRightsSummary: "Submitted advisories become part of Wordfence Threat Intelligence following disclosure timelines.",
    disputeSummary: "Wordfence makes final determinations on scope, severity, CVSS scoring, and reward eligibility.",
    sampleClauseExcerpt: "If AI tools are used at any stage to assist with or generate a report, this must be accurately disclosed. All reports must be manually verified before submission. Fully automated generation and submission of reports is strictly prohibited and may result in permanent removal.",
  },
  {
    id: "patchstack",
    name: "Patchstack Bug Bounty",
    category: "Bug Bounty",
    officialTermsUrl: "https://patchstack.com/bug-bounty/",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "AI tools are permitted for research assistance, but researchers bear full responsibility. Hallucinated or untested AI reports trigger cooldowns and payout deductions.",
    keyObligations: [
      "Include reproducible, tested proofs of concept for every report.",
      "Keep rejection rates low; rejected reports reduce monthly XP pool payouts.",
    ],
    redFlags: [
      "Rejection-rate penalty directly scales down cash share from the monthly pool.",
      "Untested AI assumptions can cause a 1-week to 1-month submission cooldown.",
    ],
    dataRightsSummary: "Coordinated disclosure rules govern publication timing for WordPress/npm security advisories.",
    disputeSummary: "Triage team rulings determine validity, XP points, and zeroday eligibility.",
    sampleClauseExcerpt: "AI tools may assist your research, but you remain solely responsible for accuracy and reproducibility. Submitting untested AI-generated assumptions incurs cooldown penalties, and your rejection rate reduces your eligible share of the monthly bounty pool.",
  },
  {
    id: "devpost",
    name: "Devpost",
    category: "Hackathons",
    officialTermsUrl: "https://info.devpost.com/terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "Platform allows hackathon projects built with AI, but individual hackathon Official Rules govern AI code/text disclosure strictly (e.g., human-written submission descriptions).",
    keyObligations: [
      "Read each individual hackathon's Official Rules for eligibility, dates, and AI clauses.",
      "Ensure any third-party APIs, SDKs, or datasets are properly licensed and disclosed.",
      "Do not automate voting, judging, or account creation.",
    ],
    redFlags: [
      "Many contests require project descriptions to be written by participants without AI-generated narrative text.",
      "Regional eligibility exclusions and tax/KYC deadlines apply to cash winners.",
    ],
    dataRightsSummary: "You generally retain IP in your submission unless specific contest rules state otherwise; you grant display rights for showcase/judging.",
    disputeSummary: "Contest sponsor and administrator decisions are final under each hackathon's Official Rules.",
    sampleClauseExcerpt: "Each competition is governed by its Official Rules. Submissions must be original work created during the submission window, disclose third-party tools and libraries, and comply with participant-authored description rules. Automated voting or fraudulent entries result in disqualification.",
  },
  {
    id: "kaggle",
    name: "Kaggle",
    category: "Competitions",
    officialTermsUrl: "https://www.kaggle.com/terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "ML/AI models are core to competitions; automated account creation, scraping outside official API, or undisclosed external data/models violate rules.",
    keyObligations: [
      "Follow each competition's rules on external data, pretrained models, and winner licensing.",
      "Maintain a single account per participant and use the official Kaggle API.",
    ],
    redFlags: [
      "Winning solutions often require granting an open-source license (e.g., MIT/Apache/CC) to the host.",
      "Private code/label sharing outside a merged team causes immediate disqualification.",
    ],
    dataRightsSummary: "Competition datasets are strictly scoped to competition participation unless marked otherwise.",
    disputeSummary: "Host verification and reproducibility checks are required before prize payout.",
    sampleClauseExcerpt: "Use of external data and automated tools must be disclosed in accordance with competition rules. One account per participant is permitted. Prize winners must provide reproducible code and accept the competition's required license grant.",
  },
  {
    id: "openai-api",
    name: "OpenAI API",
    category: "AI Provider",
    officialTermsUrl: "https://openai.com/policies/business-terms/",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "API inference is designed for programmatic AI applications within usage policies. API data is not used to train models by default under business/API terms.",
    keyObligations: [
      "Comply with Usage Policies (no illegal acts, abuse, or safety bypasses).",
      "Protect API keys; implement BYOK or server-side auth safely.",
      "Do not represent outputs as human-generated where prohibited.",
    ],
    redFlags: [
      "Rate-limit tiering and usage-based billing can accrue unexpected charges without spend caps.",
    ],
    dataRightsSummary: "Customer retains ownership of inputs and outputs; API data excluded from model training by default (subject to retention/abuse monitoring policies).",
    disputeSummary: "Commercial terms include governing law and arbitration/class-action provisions depending on account type.",
    sampleClauseExcerpt: "We do not use Customer API data to train our models by default. You retain all rights in your Inputs and Outputs, subject to compliance with Usage Policies and applicable law.",
  },
  {
    id: "anthropic-api",
    name: "Anthropic API",
    category: "AI Provider",
    officialTermsUrl: "https://www.anthropic.com/legal/commercial-terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Commercial API permits automated software and agent workflows subject to Acceptable Use Policy. Commercial API prompts are not used for training by default.",
    keyObligations: [
      "Follow Acceptable Use Policy and human-oversight requirements for high-risk domains.",
      "Never use outputs to train competing foundation models if restricted by terms.",
    ],
    redFlags: [
      "Certain consumer vs commercial plan distinctions affect data retention and training opt-out.",
    ],
    dataRightsSummary: "Commercial customers retain rights in Inputs and Outputs; no training on commercial API traffic by default.",
    disputeSummary: "Commercial Terms govern liability caps, indemnity, and Delaware/California law provisions.",
    sampleClauseExcerpt: "Anthropic does not train models on Commercial API inputs or outputs by default. Customer must comply with the Acceptable Use Policy and maintain appropriate safeguards for automated agent deployments.",
  },
  {
    id: "google-gemini-api",
    name: "Google Gemini API",
    category: "AI Provider",
    officialTermsUrl: "https://ai.google.dev/gemini-api/terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Permits programmatic AI usage. Critical distinction: Paid tier does not use prompts to improve products; Free tier permits human review and product improvement.",
    keyObligations: [
      "Use paid billing tier whenever processing confidential or personal user data.",
      "Comply with Generative AI Prohibited Use Policy.",
    ],
    redFlags: [
      "Free-tier API requests may be logged, reviewed, and used to improve Google services.",
    ],
    dataRightsSummary: "Distinct privacy/training commitments between Unpaid (data may be used for improvement) and Paid (not used to train models) services.",
    disputeSummary: "Google APIs Terms of Service govern dispute resolution and liability limits.",
    sampleClauseExcerpt: "For Unpaid Services, Google may use submitted content to improve products and train models; human reviewers may read sample logs. For Paid Services, submitted prompts and responses are not used to improve models.",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    category: "Infrastructure",
    officialTermsUrl: "https://www.cloudflare.com/terms/",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "restricted",
    aiSummary: "Allows legitimate API management of your own zones/workers, but forbids bypassing bot defenses, CAPTCHAs, or using non-HTML CDN bandwidth disproportionately on free plans.",
    keyObligations: [
      "Use official Cloudflare APIs for zone management and Workers deployments.",
      "Do not attempt to bypass anti-bot challenges on third-party sites.",
    ],
    redFlags: [
      "Free/Pro plans restrict serving large non-HTML files (video/archives) solely through standard CDN.",
      "Broad acceptable-use enforcement allows rapid suspension for abuse complaints.",
    ],
    dataRightsSummary: "Customer retains content rights; telemetry and security logs processed under DPA.",
    disputeSummary: "Self-serve terms include liability caps and binding dispute provisions depending on jurisdiction.",
    sampleClauseExcerpt: "You may not bypass security controls, access restrictions, or automated challenge mechanisms protecting customer sites. Standard CDN plans are intended primarily for HTML web content delivery.",
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "Payments",
    officialTermsUrl: "https://stripe.com/legal/ssa",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Official API and Connect workflows explicitly support automated billing and platform payouts, with strict KYC/KYB identity and prohibited-business compliance.",
    keyObligations: [
      "Complete KYC/identity verification and comply with restricted-business list.",
      "Obtain clear user consent before initiating recurring charges or renewals.",
    ],
    redFlags: [
      "High chargeback/dispute ratios can trigger rolling reserves or account termination.",
      "Automated card testing or deceptive billing flows violate core terms and law.",
    ],
    dataRightsSummary: "PCI-DSS compliance rules govern cardholder data handling; Stripe processes transaction telemetry under privacy notice.",
    disputeSummary: "Binding arbitration with opt-out window available in U.S. Stripe Services Agreement.",
    sampleClauseExcerpt: "Users must complete identity verification, honor transparent billing disclosures, and comply with Prohibited and Restricted Businesses lists. Funds may be held in reserve if dispute risk increases. Binding arbitration applies unless you opt out within the stated window.",
  },
  {
    id: "npm",
    name: "npm Registry",
    category: "Package Registry",
    officialTermsUrl: "https://docs.npmjs.com/policies/terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Automated CI/CD publishing and dependency installs are standard; spam packages, typosquatting, and malicious automated publishing are banned.",
    keyObligations: [
      "Use scoped tokens/trusted publishing and maintain accurate package metadata.",
      "Respect security advisories and malware policies.",
    ],
    redFlags: [
      "Public packages cannot always be unpublished after 72 hours or when depended upon.",
    ],
    dataRightsSummary: "Public packages grant broad redistribution rights per declared OSS license.",
    disputeSummary: "Governed by GitHub/npm terms and open-source namespace dispute policy.",
    sampleClauseExcerpt: "Automated package publishing via CI/CD is supported subject to authentication and abuse policies. You may not publish malicious code, spam packages, or misleading typosquats. Published public versions may be retained to protect downstream builds.",
  },
  {
    id: "pypi",
    name: "PyPI",
    category: "Package Registry",
    officialTermsUrl: "https://policies.python.org/pypi.org/Terms-of-Use/",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Trusted Publishers and CI automation are encouraged; scraping mirrors should use official Simple API/BigQuery datasets instead of aggressive crawling.",
    keyObligations: [
      "Do not upload malware, spam, or empty placeholder name-squatting packages.",
      "Use APIs/PEP 503 Simple index rather than scraping web HTML.",
    ],
    redFlags: [
      "Non-compliant or unmaintained projects may be removed or transferred under PEP 541.",
    ],
    dataRightsSummary: "You retain copyright and license packages under your chosen license; grant PyPI distribution rights.",
    disputeSummary: "Administered by Python Software Foundation under Acceptable Use Policy.",
    sampleClauseExcerpt: "PyPI supports automated publishing through API tokens and OIDC Trusted Publishers. Automated clients must use documented index APIs rather than scraping HTML pages and must not submit spam or malicious software.",
  },
  {
    id: "huggingface",
    name: "Hugging Face Hub",
    category: "AI Platform",
    officialTermsUrl: "https://huggingface.co/terms-of-service",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Programmatic Hub API/CLI access for models, datasets, and Spaces is supported. Individual model/dataset cards carry separate license terms (some non-commercial).",
    keyObligations: [
      "Check each model and dataset's individual license before commercial redistribution.",
      "Respect gated-model access terms and attribution requirements.",
    ],
    redFlags: [
      "Hosting on the Hub does NOT imply MIT/Apache licensing; many weights restrict commercial use.",
    ],
    dataRightsSummary: "Users retain IP in uploads; public repos grant license needed for hosting, preview, and API serving.",
    disputeSummary: "Governed by Hugging Face Terms of Service and DMCA/safety takedown workflows.",
    sampleClauseExcerpt: "Access to models and datasets via the Hub API is permitted within acceptable use limits. Each repository may be governed by its own license or gated access agreement, which supersedes general expectations of commercial reuse.",
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "Infrastructure",
    officialTermsUrl: "https://vercel.com/legal/terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Git-driven CI/CD and API deployments are built in. Hobby tier is strictly non-commercial; commercial monetization requires Pro/Enterprise.",
    keyObligations: [
      "Use Pro/Enterprise plan for commercial projects and revenue-generating apps.",
      "Follow Fair Use Guidelines for bandwidth and serverless execution.",
    ],
    redFlags: [
      "Hobby tier Terms restrict commercial usage — a common gotcha for indie SaaS launches.",
    ],
    dataRightsSummary: "You retain ownership of deployed code and end-user data.",
    disputeSummary: "Commercial terms include liability limits and U.S. governing law.",
    sampleClauseExcerpt: "Hobby accounts are limited to personal, non-commercial use. Commercial projects must upgrade to a Pro or Enterprise plan. Automated deployments via Git and CLI are supported within Fair Use limits.",
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "Infrastructure",
    officialTermsUrl: "https://supabase.com/terms",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "API and automated backend workflows are standard. Security VDP explicitly bars raw unverified AI/scanner reports without manual validation.",
    keyObligations: [
      "Test security only against accounts/projects you own and use required VDP headers.",
      "Configure Row-Level Security (RLS) properly; you are responsible for DB access policies.",
    ],
    redFlags: [
      "Unverified automated vulnerability reports are closed as Not Applicable.",
    ],
    dataRightsSummary: "Customer retains ownership of application databases and storage objects.",
    disputeSummary: "Standard SaaS terms with liability caps and California/Delaware provisions.",
    sampleClauseExcerpt: "Programmatic API access to your own projects is supported. Raw output from automated scanners or AI tools without manual verification is prohibited in vulnerability reports.",
  },
  {
    id: "stackoverflow",
    name: "Stack Overflow",
    category: "Knowledge Community",
    officialTermsUrl: "https://stackoverflow.com/legal/terms-of-service/public",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "prohibited",
    aiSummary: "Posting AI-generated answers on Stack Overflow is prohibited under community policy, and scraping content for commercial AI training is barred outside licensed feeds.",
    keyObligations: [
      "Human-author answers; do not post unverified LLM answers.",
      "Attribute copied Q&A content under CC BY-SA 4.0 license terms.",
    ],
    redFlags: [
      "Perpetual CC BY-SA license on public posts means submitted content cannot easily be withdrawn.",
      "Strict automated scraping bans protect commercial API licensing.",
    ],
    dataRightsSummary: "User posts are licensed under CC BY-SA 4.0 (share-alike + attribution required).",
    disputeSummary: "Governing law in New York with standard terms disclaimers.",
    sampleClauseExcerpt: "Subscribers may not use automated means to scrape or collect content for commercial datasets or AI training without a separate license. Community policy prohibits posting AI-generated answers. Contributions are licensed perpetually under CC BY-SA 4.0.",
  },
  {
    id: "reddit",
    name: "Reddit",
    category: "Social Platform",
    officialTermsUrl: "https://redditinc.com/policies/user-agreement",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "restricted",
    aiSummary: "Requires explicit Data API terms compliance and commercial approval for high-volume or AI training access. Unlicensed scraping is prohibited.",
    keyObligations: [
      "Use OAuth Data API within free/commercial quotas; disclose automated bots.",
      "Do not scrape public threads to train models or resell data without agreement.",
    ],
    redFlags: [
      "Broad worldwide, royalty-free, sublicensable license granted over user-submitted posts.",
      "Strict automated spam and manipulation bans.",
    ],
    dataRightsSummary: "You retain copyright but grant Reddit a broad, irrevocable, royalty-free license including sublicensing.",
    disputeSummary: "California law and venue provisions; review updates regularly as API pricing evolves.",
    sampleClauseExcerpt: "You grant us a worldwide, royalty-free, perpetual, sublicensable license to use, host, reproduce, and distribute Your Content. Automated access outside the approved Data API terms, including unauthorized scraping for model training, is prohibited.",
  },
  {
    id: "mozilla",
    name: "Mozilla",
    category: "Open Web",
    officialTermsUrl: "https://www.mozilla.org/en-US/about/legal/terms/mozilla/",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted",
    aiSummary: "Open-web focus with transparent privacy commitments and strong user control over AI features, local execution, and open-source licensing (MPL 2.0).",
    keyObligations: [
      "Respect open-source license notices (MPL 2.0 / Apache / MIT) when redistributing.",
      "Do not infringe Mozilla trademarks when naming derivative projects.",
    ],
    redFlags: [
      "Trademark restrictions apply even when source code itself is freely forkable.",
    ],
    dataRightsSummary: "Strong data minimization and transparent telemetry controls; open-source licenses govern code contributions.",
    disputeSummary: "Standard open-web terms prioritizing user transparency.",
    sampleClauseExcerpt: "Source code is made available under open-source licenses such as MPL 2.0. We minimize personal data collection and give users transparent control over optional features. Trademarks may not be used without permission.",
  },
  {
    id: "wikipedia",
    name: "Wikipedia / Wikimedia",
    category: "Knowledge Community",
    officialTermsUrl: "https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use",
    lastVerified: "2026-12-30",
    aiAutomationPolicy: "permitted_with_disclosure",
    aiSummary: "Bots and automated editing require explicit community approval (BRFA) and proper User-Agent headers. Bulk scraping should use free official dumps instead of hitting live pages.",
    keyObligations: [
      "Use official Wikimedia dumps or APIs with an identifying User-Agent header.",
      "Obtain Bot Approvals Group authorization before running automated edits.",
      "Preserve CC BY-SA 4.0 attribution when reusing articles.",
    ],
    redFlags: [
      "Unapproved automated editing or anonymous scraping leads to immediate IP/bot blocks.",
    ],
    dataRightsSummary: "Text contributions are freely licensed under CC BY-SA 4.0 and GFDL.",
    disputeSummary: "Governed by California law with community dispute resolution processes.",
    sampleClauseExcerpt: "Automated tools reading large volumes must use official database dumps or APIs with descriptive User-Agent headers. Automated edits require prior community bot approval. All text is shared under CC BY-SA 4.0 with required attribution.",
  },
];

export const SAMPLE_CLAUSES = [
  {
    id: "permissive-api",
    label: "Permissive Dev API",
    title: "Example Developer API Terms (User-Friendly)",
    text: "You retain all ownership rights to Your Content, code, inputs, and outputs. We do not use customer API data to train our models by default. Automated API access is permitted within documented rate limits using official SDKs and OAuth tokens. We will provide at least 30 days advance notice by email before any material changes to these Terms. Either party may terminate at any time, and you may export your data for 30 days after termination. You may opt out of binding arbitration within 30 days of accepting these Terms by emailing legal@example.org.",
  },
  {
    id: "restrictive-saas",
    label: "Restrictive SaaS ToS",
    title: "Example Restrictive Consumer SaaS ToS (High Risk)",
    text: "By using this Service, you grant us a perpetual, irrevocable, worldwide, royalty-free, transferable, and sublicensable license to use, modify, reproduce, and train artificial intelligence models on Your Content without compensation. Automated access, bots, scrapers, or AI tools are strictly prohibited and may result in immediate termination without notice or refund. We may modify these Terms at any time in our sole discretion without notice, and continued use constitutes acceptance. Subscriptions automatically renew at the then-current price unless canceled 30 days prior to the billing date. All disputes shall be resolved exclusively by binding arbitration, and you waive any right to participate in a class action lawsuit. Our total liability shall not exceed $10, and you agree to indemnify and hold us harmless from all claims. We may sell or share your personal data with third-party advertising partners. Contact jane.doe@example.com or 415-555-0199 for notices.",
  },
  {
    id: "hackathon-rules",
    label: "Hackathon Rules (AI Disclosure)",
    title: "Example Hackathon Official Rules (Conditional AI)",
    text: "Open to individuals who are at least the age of majority in their jurisdiction. No purchase necessary. AI-assisted coding tools are permitted provided you disclose which tools were used and manually verify all submitted code and claims. Project narrative explanations must be written by participants without AI-generated text. You retain intellectual property rights in your submission while granting the Sponsor a limited license to display and judge the entry. Prizes are paid after identity and tax verification. Questions may be sent to rules@example.org.",
  },
];

export function findServiceById(id) {
  if (!id || typeof id !== "string") return null;
  const norm = id.trim().toLowerCase();
  return SERVICES.find((s) => s.id === norm || s.name.toLowerCase() === norm) || null;
}

export function listServicesFiltered({ category = "", aiPolicy = "", query = "" } = {}) {
  const cat = String(category || "").trim().toLowerCase();
  const pol = String(aiPolicy || "").trim().toLowerCase();
  const q = String(query || "").trim().toLowerCase();
  return SERVICES.filter((s) => {
    if (cat && cat !== "all" && !s.category.toLowerCase().includes(cat)) return false;
    if (pol && pol !== "all" && s.aiAutomationPolicy !== pol) return false;
    if (q) {
      const hay = [
        s.id,
        s.name,
        s.category,
        s.aiSummary,
        s.dataRightsSummary,
        s.disputeSummary,
        ...s.keyObligations,
        ...s.redFlags,
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
