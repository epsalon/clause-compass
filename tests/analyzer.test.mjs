import test from "node:test";
import assert from "node:assert/strict";
import { analyzeTermsText, CATEGORIES, compareServices, redactPersonalText, sha256Hex } from "../analyzer.js";
import { findServiceById, listServicesFiltered, POLICY_LEVELS, SAMPLE_CLAUSES, SERVICES } from "../data/services.js";

test("SERVICES catalog has 20 valid entries with HTTPS official URLs", () => {
  assert.equal(SERVICES.length, 20);
  const ids = new Set();
  for (const s of SERVICES) {
    assert.ok(s.id && !ids.has(s.id), `duplicate/empty id: ${s.id}`);
    ids.add(s.id);
    assert.ok(s.name, "missing name");
    assert.ok(s.category, "missing category");
    assert.match(s.officialTermsUrl, /^https:\/\//, `non-HTTPS URL for ${s.id}`);
    assert.ok(POLICY_LEVELS[s.aiAutomationPolicy], `invalid policy tier for ${s.id}: ${s.aiAutomationPolicy}`);
    assert.ok(Array.isArray(s.keyObligations) && s.keyObligations.length > 0);
    assert.ok(Array.isArray(s.redFlags) && s.redFlags.length > 0);
    assert.ok(s.sampleClauseExcerpt.length > 30);
  }
});

test("listServicesFiltered and findServiceById work", () => {
  assert.equal(findServiceById("GitHub").id, "github");
  assert.equal(findServiceById("nonexistent"), null);
  const prohibited = listServicesFiltered({ aiPolicy: "prohibited" });
  assert.ok(prohibited.some((s) => s.id === "stackoverflow"));
  const bounty = listServicesFiltered({ category: "Bug Bounty" });
  assert.ok(bounty.length >= 3);
});

test("redactPersonalText scrubs emails, phones, SSN/card digits, and @handles", () => {
  const input = "Email alice@example.com or call 415-555-0199. SSN 123-45-6789. Ping @myhandle.";
  const res = redactPersonalText(input);
  assert.equal(res.counts.emails, 1);
  assert.equal(res.counts.phones, 1);
  assert.equal(res.counts.cardsOrSsn, 1);
  assert.equal(res.counts.handles, 1);
  assert.equal(res.total, 4);
  assert.ok(!res.redacted.includes("alice@example.com"));
  assert.ok(!res.redacted.includes("415-555-0199"));
  assert.ok(!res.redacted.includes("123-45-6789"));
  assert.ok(!res.redacted.includes("@myhandle"));
});

test("analyzeTermsText handles empty input cleanly", async () => {
  const res = await analyzeTermsText("   ");
  assert.equal(res.ok, false);
  assert.ok(res.reason);
});

test("analyzeTermsText gives high score to permissive API and low score to restrictive SaaS", async () => {
  const perm = await analyzeTermsText(SAMPLE_CLAUSES.find((c) => c.id === "permissive-api").text);
  const rest = await analyzeTermsText(SAMPLE_CLAUSES.find((c) => c.id === "restrictive-saas").text, { redactPii: true });
  const hack = await analyzeTermsText(SAMPLE_CLAUSES.find((c) => c.id === "hackathon-rules").text);

  assert.equal(perm.ok, true);
  assert.ok(perm.overallScore >= 85, `expected permissive >= 85, got ${perm.overallScore}`);
  assert.equal(perm.aiVerdict, "allowed");
  assert.match(perm.fingerprintSha256, /^[a-f0-9]{64}$/);

  assert.equal(rest.ok, true);
  assert.ok(rest.overallScore <= 45, `expected restrictive <= 45, got ${rest.overallScore}`);
  assert.equal(rest.aiVerdict, "restricted");
  assert.equal(rest.piiTotal, 2);
  assert.ok(rest.findings.every((f) => !f.quote.includes("jane.doe@example.com")));
  assert.equal(Object.keys(rest.categoryScores).length, CATEGORIES.length);

  assert.equal(hack.ok, true);
  assert.equal(hack.aiVerdict, "conditional");

  // Determinism check
  const h1 = await sha256Hex("hello");
  const h2 = await sha256Hex("hello");
  assert.equal(h1, h2);
});

test("compareServices compares two valid platforms and rejects invalid IDs", () => {
  const ok = compareServices("github", "stackoverflow");
  assert.equal(ok.ok, true);
  assert.equal(ok.morePermissiveForAi, "github");
  assert.equal(ok.services.length, 2);
  assert.ok(ok.comparisonRows.length >= 5);

  const bad = compareServices("github", "does-not-exist");
  assert.equal(bad.ok, false);
});
