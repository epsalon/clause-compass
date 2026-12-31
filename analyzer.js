// Deterministic, zero-dependency Terms-of-Use & AI-Policy analyzer.
// Runs identically in modern browsers and Node.js 22+.
// Informational tooling only — NOT legal advice.

import { findServiceById, POLICY_LEVELS } from "./data/services.js";

export const DISCLAIMER =
  "Informational analysis based on transparent keyword and clause patterns. Not legal advice. Always read the official live terms before making legal or commercial decisions.";

export const CATEGORIES = [
  { id: "ai_automation", label: "AI & Automation" },
  { id: "data_license", label: "Data & IP License" },
  { id: "dispute_arbitration", label: "Disputes & Arbitration" },
  { id: "termination", label: "Termination" },
  { id: "unilateral_changes", label: "Unilateral Changes" },
  { id: "billing_renewal", label: "Billing & Auto-Renewal" },
  { id: "liability_indemnity", label: "Liability & Indemnity" },
  { id: "privacy_sharing", label: "Privacy & Data Sharing" },
];

const SEVERITY_PENALTY = {
  low: 5,
  medium: 11,
  high: 20,
  critical: 28,
  positive: -12,
};

const RULES = [
  // AI & Automation
  {
    id: "ai-prohibited",
    category: "ai_automation",
    severity: "critical",
    label: "AI / automation explicitly prohibited",
    explanation: "Clause restricts or bans bots, scrapers, automated access, or AI-generated submissions.",
    pattern: /\b(?:no|not|never|prohibit(?:s|ed|ing)?|ban(?:s|ned|ning)?|forbid(?:s|den)?|barred|unauthorized|must\s+not|may\s+not)\b[^.!?;\n]{0,70}\b(?:ai[- ]?(?:generated|assisted|tools?)|artificial intelligence|automated\s+(?:access|means|tools?|submission|scraping|bots?)|bots?|scrapers?|scraping|crawling|bulk\s+automation)\b|\b(?:automated\s+(?:access|means|tools?|requests?)|bots?|scrapers?|scraping|ai\s+tools?)\b[^.!?;\n]{0,50}\b(?:strictly\s+)?(?:prohibited|banned|forbidden|not\s+permitted|not\s+allowed|barred)\b/i,
  },
  {
    id: "ai-training-on-user-data",
    category: "ai_automation",
    severity: "high",
    label: "Broad right to train AI on your content",
    explanation: "Text suggests your uploaded content, prompts, or outputs may be used to train AI models.",
    pattern: /\b(?:train|training|improve|fine[- ]?tun(?:e|ing))\b[^.!?;\n]{0,55}\b(?:ai|artificial intelligence|machine learning|models?|algorithms?)\b(?![^.!?;\n]{0,40}\bnot\b)/i,
    skipIf: /\b(?:do\s+not|does\s+not|will\s+not|never|not\s+used\s+to)\s+(?:use[^.!?;\n]{0,40}to\s+)?(?:train|improve|fine[- ]?tune)/i,
  },
  {
    id: "ai-disclosure-required",
    category: "ai_automation",
    severity: "medium",
    label: "AI disclosure or human verification required",
    explanation: "AI assistance appears permitted when disclosed and/or manually validated by a human.",
    pattern: /\b(?:disclos(?:e|ed|ure)|manually\s+(?:verif|validat)\w*|human\s+(?:verif|oversight|author|written)|without\s+ai[- ]?generated\s+text|participant[- ]authored)\b/i,
  },
  {
    id: "ai-permitted-positive",
    category: "ai_automation",
    severity: "positive",
    label: "AI / API automation explicitly permitted",
    explanation: "Clause explicitly allows sanctioned API/automated tooling or AI-assisted workflows.",
    pattern: /\b(?:ai[- ]?(?:assisted|tools?)|automated\s+(?:api|access|publishing|deployments?)|programmatic\s+api)\b[^.!?;\n]{0,45}\b(?:permitted|allowed|supported|encouraged|welcome)\b/i,
  },
  {
    id: "ai-no-training-positive",
    category: "ai_automation",
    severity: "positive",
    label: "Explicit commitment NOT to train on your data",
    explanation: "Protects your inputs and outputs from being used for model training by default.",
    pattern: /\b(?:do\s+not|does\s+not|will\s+not|never|not\s+used\s+to)\s+(?:use\s+[^.!?;\n]{0,45}\s+to\s+)?(?:train|fine[- ]?tune)\b[^.!?;\n]{0,30}\b(?:models?|ai|algorithms?)\b/i,
  },

  // Data & IP License
  {
    id: "ip-perpetual-irrevocable",
    category: "data_license",
    severity: "critical",
    label: "Perpetual, irrevocable, sublicensable license",
    explanation: "Grants permanent, hard-to-revoke rights over content you upload, including sublicensing.",
    pattern: /\b(?:perpetual|irrevocable)\b[^.!?;\n]{0,65}\b(?:license|right)\b|\b(?:royalty[- ]free|sublicensable|transferable)\b[^.!?;\n]{0,45}\b(?:perpetual|irrevocable)\b/i,
  },
  {
    id: "ip-worldwide-royalty-free",
    category: "data_license",
    severity: "medium",
    label: "Worldwide royalty-free content license",
    explanation: "Standard for public hosting/display, but confirm whether rights exceed hosting your content.",
    pattern: /\bworldwide\b[^.!?;\n]{0,45}\broyalty[- ]free\b[^.!?;\n]{0,35}\blicense\b/i,
  },
  {
    id: "ip-retain-ownership-positive",
    category: "data_license",
    severity: "positive",
    label: "Explicitly confirms you retain ownership",
    explanation: "Positive signal that copyright/IP in your content, code, or inputs remains yours.",
    pattern: /\byou\s+(?:retain|keep|own)\s+(?:all\s+)?(?:ownership|rights?|copyright|intellectual\s+property|ip)\b/i,
  },

  // Dispute & Arbitration
  {
    id: "dispute-binding-arbitration",
    category: "dispute_arbitration",
    severity: "high",
    label: "Mandatory binding arbitration",
    explanation: "Limits your ability to take disputes to public court or jury trial.",
    pattern: /\b(?:mandatory|binding|exclusive(?:ly)?)\b[^.!?;\n]{0,35}\barbitration\b/i,
  },
  {
    id: "dispute-class-action-waiver",
    category: "dispute_arbitration",
    severity: "high",
    label: "Class-action waiver",
    explanation: "Waives your right to participate in collective/class-action lawsuits.",
    pattern: /\b(?:waiv(?:e|er|ing)?|forgo|relinquish)\b[^.!?;\n]{0,45}\bclass[- ]action\b/i,
  },
  {
    id: "dispute-opt-out-positive",
    category: "dispute_arbitration",
    severity: "positive",
    label: "Arbitration opt-out window provided",
    explanation: "Gives you a concrete window (commonly 30 days) to opt out of mandatory arbitration.",
    pattern: /\bopt[- ]?out\b[^.!?;\n]{0,55}\barbitration\b|\barbitration\b[^.!?;\n]{0,55}\bopt[- ]?out\b/i,
  },

  // Termination
  {
    id: "term-without-notice",
    category: "termination",
    severity: "high",
    label: "Termination without notice or refund",
    explanation: "Service may suspend/terminate your account immediately without prior warning or refund.",
    pattern: /\b(?:immediate(?:ly)?\s+)?terminat(?:e|ion)\b[^.!?;\n]{0,45}\bwithout\s+(?:prior\s+)?(?:notice|refund|cause|warning)\b|\bsuspend\b[^.!?;\n]{0,35}\bwithout\s+(?:prior\s+)?notice\b/i,
  },
  {
    id: "term-data-export-positive",
    category: "termination",
    severity: "positive",
    label: "Post-termination data export window",
    explanation: "Protects portability by letting you retrieve your data after ending the account.",
    pattern: /\bexport\s+your\s+data\b|\b\d+[- ]days?\s+(?:to\s+)?(?:export|retrieve|download)\b/i,
  },

  // Unilateral Changes
  {
    id: "changes-no-notice",
    category: "unilateral_changes",
    severity: "high",
    label: "Unilateral changes without notice",
    explanation: "Provider can rewrite terms anytime without advance notice; continued use implies consent.",
    pattern: /\b(?:modify|change|update|revise|amend)\b[^.!?;\n]{0,45}\bterms\b[^.!?;\n]{0,55}\b(?:at\s+any\s+time|sole\s+discretion|without\s+(?:prior\s+)?notice)\b/i,
  },
  {
    id: "changes-notice-positive",
    category: "unilateral_changes",
    severity: "positive",
    label: "Advance notice before material changes",
    explanation: "Commits to notifying users ahead of material policy updates.",
    pattern: /\b(?:at\s+least\s+)?\d+\s+days?\s+(?:advance\s+|prior\s+)?notice\b[^.!?;\n]{0,55}\b(?:material\s+)?(?:changes?|updates?|modifications?)\b/i,
  },

  // Billing & Auto-Renewal
  {
    id: "billing-auto-renew",
    category: "billing_renewal",
    severity: "medium",
    label: "Automatic subscription renewal",
    explanation: "Charges recur automatically unless canceled before the stated deadline.",
    pattern: /\b(?:automatically\s+renew(?:s|ed|ing)?|auto[- ]?renew(?:s|al)?)\b/i,
  },
  {
    id: "billing-no-refund",
    category: "billing_renewal",
    severity: "medium",
    label: "No refunds / non-refundable fees",
    explanation: "Fees paid are generally non-refundable even if service is discontinued early.",
    pattern: /\b(?:non[- ]?refundable|no\s+refunds?|without\s+(?:any\s+)?refund)\b/i,
  },
  {
    id: "billing-no-purchase-positive",
    category: "billing_renewal",
    severity: "positive",
    label: "No purchase required",
    explanation: "Indicates free participation with no upfront fee.",
    pattern: /\bno\s+purchase\s+(?:or\s+payment\s+)?(?:is\s+)?necessary\b/i,
  },

  // Liability & Indemnity
  {
    id: "liability-tiny-cap",
    category: "liability_indemnity",
    severity: "high",
    label: "Very low or zero liability cap",
    explanation: "Sharply limits what the provider owes if they cause loss or breach their obligations.",
    pattern: /\b(?:total|aggregate|maximum)\s+liability\b[^.!?;\n]{0,50}\b(?:not\s+exceed\s+\$(?:0|[1-9]\d{0,2})\b|zero|\$0)\b/i,
  },
  {
    id: "liability-indemnify",
    category: "liability_indemnity",
    severity: "medium",
    label: "Broad user indemnification clause",
    explanation: "Shifts legal defense costs and third-party claim exposure onto you.",
    pattern: /\b(?:agree\s+to\s+)?indemnify\s+and\s+hold\s+(?:us|company|sponsor)?\s*harmless\b/i,
  },

  // Privacy & Data Sharing
  {
    id: "privacy-sell-data",
    category: "privacy_sharing",
    severity: "critical",
    label: "May sell or share personal data with ad partners",
    explanation: "Allows monetizing or sharing personal data with third-party advertisers or brokers.",
    pattern: /\b(?:sell|monetize|broker)\b[^.!?;\n]{0,45}\b(?:personal\s+data|personal\s+information|user\s+data)\b|\bshare\b[^.!?;\n]{0,35}\b(?:personal\s+data|personal\s+information)\b[^.!?;\n]{0,40}\b(?:advertising|advertisers|marketing)\s+partners?\b/i,
  },
  {
    id: "privacy-human-review",
    category: "privacy_sharing",
    severity: "medium",
    label: "Human review of submitted content/logs",
    explanation: "Be cautious before pasting confidential data, API keys, or personal information.",
    pattern: /\bhuman\s+reviewers?\s+may\s+(?:read|review|inspect)\b/i,
  },
];

/**
 * Redact common PII locally before displaying, storing, or exporting text.
 */
export function redactPersonalText(text) {
  if (typeof text !== "string" || !text) {
    return { redacted: "", counts: { emails: 0, phones: 0, cardsOrSsn: 0, handles: 0 }, total: 0 };
  }
  const counts = { emails: 0, phones: 0, cardsOrSsn: 0, handles: 0 };
  let out = text;

  out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => {
    counts.emails += 1;
    return "[REDACTED_EMAIL]";
  });

  // SSN or long payment-card-like digit sequences
  out = out.replace(/\b(?:\d{3}-\d{2}-\d{4}|(?:\d[ -]?){13,16})\b/g, (m) => {
    const digits = m.replace(/\D/g, "");
    if (digits.length === 9 || (digits.length >= 13 && digits.length <= 16)) {
      counts.cardsOrSsn += 1;
      return "[REDACTED_ID_OR_CARD]";
    }
    return m;
  });

  out = out.replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g, () => {
    counts.phones += 1;
    return "[REDACTED_PHONE]";
  });

  // Social @handles (skip email leftovers)
  out = out.replace(/(?<![a-zA-Z0-9._%+-])@[a-zA-Z0-9_]{3,30}\b/g, () => {
    counts.handles += 1;
    return "[REDACTED_HANDLE]";
  });

  return {
    redacted: out,
    counts,
    total: counts.emails + counts.phones + counts.cardsOrSsn + counts.handles,
  };
}

/**
 * Compute deterministic SHA-256 hex digest using Web Crypto API.
 */
export async function sha256Hex(text) {
  const input = typeof text === "string" ? text : "";
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Split text into sentences with exact character offsets.
 */
export function splitSentencesWithOffsets(text) {
  const results = [];
  const regex = /[^.!?\n]+(?:[.!?]+|\n|$)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const raw = match[0];
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const leading = raw.indexOf(trimmed);
    const start = match.index + leading;
    const end = start + trimmed.length;
    results.push({ index: results.length, text: trimmed, start, end });
  }
  return results;
}

function scoreToGrade(score) {
  if (score >= 88) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 42) return "D";
  return "F";
}

function deriveAiVerdict(findings) {
  const ids = new Set(findings.map((f) => f.ruleId));
  if (ids.has("ai-prohibited")) return "restricted";
  if (ids.has("ai-disclosure-required")) return "conditional";
  if (ids.has("ai-permitted-positive") || ids.has("ai-no-training-positive")) return "allowed";
  return "unspecified";
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function buildActionChecklist(findings, aiVerdict) {
  const ids = new Set(findings.map((f) => f.ruleId));
  const items = [];

  if (aiVerdict === "restricted") {
    items.push("Do NOT run automated scraping, bots, or AI-generated submissions without explicit written authorization or an official API.");
  } else if (aiVerdict === "conditional") {
    items.push("Document every AI tool used, manually verify all outputs, and follow any human-authored narrative rules.");
  } else {
    items.push("Verify the platform's live rate limits and acceptable-use rules before automating requests.");
  }

  if (ids.has("ai-training-on-user-data") || ids.has("privacy-human-review")) {
    items.push("Avoid submitting confidential code, credentials, or personal data (or upgrade to a non-training paid tier).");
  }
  if (ids.has("ip-perpetual-irrevocable")) {
    items.push("Review whether you are comfortable granting an irrevocable license before uploading proprietary work.");
  }
  if (ids.has("dispute-binding-arbitration") && ids.has("dispute-opt-out-positive")) {
    items.push("Calendar the arbitration opt-out deadline (typically 30 days) if you wish to preserve court rights.");
  }
  if (ids.has("billing-auto-renew")) {
    items.push("Set a calendar reminder prior to the renewal cancellation cutoff to avoid unexpected charges.");
  }
  if (ids.has("privacy-sell-data")) {
    items.push("Check privacy opt-out controls (e.g., Global Privacy Control / Do Not Sell or Share) before creating an account.");
  }
  if (items.length === 1) {
    items.push("Save a dated SHA-256 snapshot of these terms so you can detect future unilateral changes.");
  }
  return items;
}

/**
 * Deterministically analyze any Terms-of-Use, EULA, or contest rules text.
 */
export async function analyzeTermsText(text, options = {}) {
  if (typeof text !== "string" || !text.trim()) {
    return { ok: false, reason: "Please provide non-empty Terms of Use or policy text to analyze." };
  }
  const redactPii = Boolean(options.redactPii);
  const redaction = redactPersonalText(text);
  const targetText = redactPii ? redaction.redacted : text;
  const fingerprintSha256 = await sha256Hex(text);
  const sentences = splitSentencesWithOffsets(targetText);
  const wordCount = (targetText.match(/\b[\w'-]+\b/g) || []).length;

  const findings = [];
  const seenRuleSentence = new Set();

  for (const s of sentences) {
    for (const rule of RULES) {
      if (rule.skipIf && rule.skipIf.test(s.text)) continue;
      if (rule.pattern.test(s.text)) {
        const key = `${rule.id}:${s.index}`;
        if (seenRuleSentence.has(key)) continue;
        seenRuleSentence.add(key);
        findings.push({
          category: rule.category,
          severity: rule.severity,
          ruleId: rule.id,
          label: rule.label,
          explanation: rule.explanation,
          quote: s.text.slice(0, 320),
          sentenceIndex: s.index,
          start: s.start,
          end: s.end,
        });
      }
    }
  }

  // Deduplicate repeated rule hits across scoring while retaining all evidence quotes (capped cleanly)
  const categoryScores = {};
  const uniquePenaltyByCategory = {};
  for (const cat of CATEGORIES) {
    categoryScores[cat.id] = 100;
    uniquePenaltyByCategory[cat.id] = new Set();
  }

  let totalPenalty = 0;
  const countedRules = new Set();
  for (const f of findings) {
    if (countedRules.has(f.ruleId)) continue;
    countedRules.add(f.ruleId);
    const delta = SEVERITY_PENALTY[f.severity] ?? 0;
    categoryScores[f.category] = clamp(categoryScores[f.category] - delta, 0, 100);
    totalPenalty += delta;
  }

  const overallScore = clamp(Math.round(85 - totalPenalty), 0, 100);
  const grade = scoreToGrade(overallScore);
  const aiVerdict = deriveAiVerdict(findings);
  const actionChecklist = buildActionChecklist(findings, aiVerdict);

  return {
    ok: true,
    fingerprintSha256,
    wordCount,
    sentenceCount: sentences.length,
    overallScore,
    grade,
    aiVerdict,
    redactedApplied: redactPii,
    piiDetected: redaction.counts,
    piiTotal: redaction.total,
    categoryScores,
    findings,
    actionChecklist,
    analyzedAt: new Date().toISOString(),
    disclaimer: DISCLAIMER,
  };
}

/**
 * Compare two indexed platforms side-by-side.
 */
export function compareServices(serviceIdA, serviceIdB) {
  const a = findServiceById(serviceIdA);
  const b = findServiceById(serviceIdB);
  if (!a) {
    return { ok: false, reason: `Unknown service "${serviceIdA}". Use list_indexed_services to see valid IDs.` };
  }
  if (!b) {
    return { ok: false, reason: `Unknown service "${serviceIdB}". Use list_indexed_services to see valid IDs.` };
  }
  const rankA = POLICY_LEVELS[a.aiAutomationPolicy]?.rank ?? 99;
  const rankB = POLICY_LEVELS[b.aiAutomationPolicy]?.rank ?? 99;
  let morePermissiveForAi = "tie";
  if (rankA < rankB) morePermissiveForAi = a.id;
  else if (rankB < rankA) morePermissiveForAi = b.id;

  return {
    ok: true,
    morePermissiveForAi,
    services: [
      {
        ...a,
        aiPolicyLabel: POLICY_LEVELS[a.aiAutomationPolicy]?.label || a.aiAutomationPolicy,
      },
      {
        ...b,
        aiPolicyLabel: POLICY_LEVELS[b.aiAutomationPolicy]?.label || b.aiAutomationPolicy,
      },
    ],
    comparisonRows: [
      {
        dimension: "AI & Automation Policy",
        [a.id]: POLICY_LEVELS[a.aiAutomationPolicy]?.label || a.aiAutomationPolicy,
        [b.id]: POLICY_LEVELS[b.aiAutomationPolicy]?.label || b.aiAutomationPolicy,
      },
      {
        dimension: "AI Summary",
        [a.id]: a.aiSummary,
        [b.id]: b.aiSummary,
      },
      {
        dimension: "Data & IP Rights",
        [a.id]: a.dataRightsSummary,
        [b.id]: b.dataRightsSummary,
      },
      {
        dimension: "Disputes & Resolution",
        [a.id]: a.disputeSummary,
        [b.id]: b.disputeSummary,
      },
      {
        dimension: "Red Flags Count",
        [a.id]: String(a.redFlags.length),
        [b.id]: String(b.redFlags.length),
      },
      {
        dimension: "Official Terms URL",
        [a.id]: a.officialTermsUrl,
        [b.id]: b.officialTermsUrl,
      },
    ],
    disclaimer: DISCLAIMER,
  };
}
