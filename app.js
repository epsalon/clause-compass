// ClauseCompass interactive workspace + shared App.page facade for site-actions.js.
import { POLICY_LEVELS, SAMPLE_CLAUSES, SERVICES, findServiceById, listServicesFiltered } from "./data/services.js";
import { analyzeTermsText, CATEGORIES, compareServices, DISCLAIMER } from "./analyzer.js";

const VAULT_STORAGE_KEY = "clause_compass_vault_v1";

function safeReadVault() {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWriteVault(entries) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(entries));
  } catch (err) {
    console.warn("Could not persist vault to localStorage", err);
  }
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "className") node.className = v;
    else if (k === "textContent") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child == null) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

class ClauseCompassPage {
  constructor() {
    this.vault = safeReadVault();
    this.lastAnalysis = null;
    this.lastTitle = "";
    this.selectedServiceId = null;
    this.activePolicyFilter = "all";
    this.searchQuery = "";
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
  }

  notify() {
    for (const fn of this.listeners) fn();
  }

  // ---- Shared operations called by BOTH UI and site-actions.js ----

  listServices(args = {}) {
    const items = listServicesFiltered(args);
    return {
      ok: true,
      count: items.length,
      services: items.map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        aiAutomationPolicy: s.aiAutomationPolicy,
        aiPolicyLabel: POLICY_LEVELS[s.aiAutomationPolicy]?.label || s.aiAutomationPolicy,
        aiSummary: s.aiSummary,
        officialTermsUrl: s.officialTermsUrl,
        lastVerified: s.lastVerified,
      })),
      disclaimer: DISCLAIMER,
    };
  }

  lookupService(serviceId) {
    const svc = findServiceById(serviceId);
    if (!svc) {
      return { ok: false, reason: `Unknown platform "${serviceId}". Use list_indexed_services to see valid IDs.` };
    }
    return {
      ok: true,
      service: {
        ...svc,
        aiPolicyLabel: POLICY_LEVELS[svc.aiAutomationPolicy]?.label || svc.aiAutomationPolicy,
      },
      disclaimer: DISCLAIMER,
    };
  }

  async analyzeText(text, options = {}) {
    const result = await analyzeTermsText(text, options);
    if (!result.ok) return result;
    this.lastAnalysis = result;
    if (options.title) this.lastTitle = String(options.title).slice(0, 120);
    this.notify();
    return result;
  }

  compareTwoServices(serviceIdA, serviceIdB) {
    return compareServices(serviceIdA, serviceIdB);
  }

  getVaultState() {
    return {
      ok: true,
      count: this.vault.length,
      entries: this.vault,
      hasActiveAnalysis: Boolean(this.lastAnalysis),
      activeAnalysisSummary: this.lastAnalysis
        ? {
            title: this.lastTitle || "Untitled policy",
            overallScore: this.lastAnalysis.overallScore,
            grade: this.lastAnalysis.grade,
            aiVerdict: this.lastAnalysis.aiVerdict,
            fingerprintSha256: this.lastAnalysis.fingerprintSha256,
            findingsCount: this.lastAnalysis.findings.length,
          }
        : null,
      disclaimer: DISCLAIMER,
    };
  }

  async saveVaultEntry({ title, text, redactPii = true } = {}) {
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) {
      return { ok: false, reason: "Please provide a title for the audit vault entry." };
    }
    let analysis = this.lastAnalysis;
    if (typeof text === "string" && text.trim()) {
      analysis = await analyzeTermsText(text, { redactPii });
      if (!analysis.ok) return analysis;
      this.lastAnalysis = analysis;
      this.lastTitle = cleanTitle;
    }
    if (!analysis) {
      return { ok: false, reason: "No analyzed text available yet. Analyze a policy first or supply text." };
    }
    const id = `audit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id,
      title: cleanTitle,
      savedAt: new Date().toISOString(),
      overallScore: analysis.overallScore,
      grade: analysis.grade,
      aiVerdict: analysis.aiVerdict,
      fingerprintSha256: analysis.fingerprintSha256,
      findingsCount: analysis.findings.length,
      categoryScores: analysis.categoryScores,
      checklist: analysis.actionChecklist.map((label) => ({ label, done: false })),
    };
    this.vault.unshift(entry);
    safeWriteVault(this.vault);
    this.notify();
    return { ok: true, entry, vaultCount: this.vault.length };
  }

  toggleChecklistItem(entryId, itemIndex, done) {
    const entry = this.vault.find((e) => e.id === entryId);
    if (!entry) {
      return { ok: false, reason: `Vault entry "${entryId}" was not found.` };
    }
    if (!Number.isInteger(itemIndex) || itemIndex < 0 || itemIndex >= entry.checklist.length) {
      return { ok: false, reason: `Checklist index ${itemIndex} is out of range for "${entryId}".` };
    }
    entry.checklist[itemIndex].done = Boolean(done);
    safeWriteVault(this.vault);
    this.notify();
    return { ok: true, entryId, itemIndex, done: entry.checklist[itemIndex].done, entry };
  }

  buildExportPayload({ format = "json", entryId = "" } = {}) {
    const selected = entryId ? this.vault.find((e) => e.id === entryId) : null;
    if (entryId && !selected) {
      return { ok: false, reason: `Vault entry "${entryId}" was not found.` };
    }
    const payload = {
      schema: "clausecompass-compliance-receipt/v1",
      generatedAt: new Date().toISOString(),
      disclaimer: DISCLAIMER,
      scope: selected ? "single_entry" : "vault_and_active_analysis",
      entry: selected || undefined,
      vault: selected ? undefined : this.vault,
      activeAnalysis: selected ? undefined : this.lastAnalysis,
    };
    if (format === "markdown") {
      const lines = [
        "# ClauseCompass Compliance Receipt",
        "",
        `Generated: ${payload.generatedAt}`,
        "",
        `> ${DISCLAIMER}`,
        "",
      ];
      const entries = selected ? [selected] : this.vault;
      if (this.lastAnalysis && !selected) {
        lines.push(
          "## Active Analysis",
          `- **Title:** ${this.lastTitle || "Untitled"}`,
          `- **Score / Grade:** ${this.lastAnalysis.overallScore}/100 (${this.lastAnalysis.grade})`,
          `- **AI Verdict:** ${this.lastAnalysis.aiVerdict}`,
          `- **SHA-256:** \`${this.lastAnalysis.fingerprintSha256}\``,
          `- **Findings:** ${this.lastAnalysis.findings.length}`,
          ""
        );
      }
      if (entries.length) {
        lines.push("## Saved Audit Vault");
        for (const e of entries) {
          lines.push(
            `### ${e.title} (${e.grade}, ${e.overallScore}/100)`,
            `- Saved: ${e.savedAt}`,
            `- SHA-256: \`${e.fingerprintSha256}\``,
            `- AI Verdict: ${e.aiVerdict}`,
            ...e.checklist.map((c) => `- [${c.done ? "x" : " "}] ${c.label}`),
            ""
          );
        }
      }
      return {
        ok: true,
        format: "markdown",
        filename: `clausecompass-receipt-${Date.now()}.md`,
        mime: "text/markdown;charset=utf-8",
        content: lines.join("\n"),
      };
    }
    return {
      ok: true,
      format: "json",
      filename: `clausecompass-receipt-${Date.now()}.json`,
      mime: "application/json;charset=utf-8",
      content: JSON.stringify(payload, null, 2),
    };
  }

  exportReport(args = {}) {
    const built = this.buildExportPayload(args);
    if (!built.ok) return built;
    if (typeof document !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined") {
      const blob = new Blob([built.content], { type: built.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = built.filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return {
      ok: true,
      format: built.format,
      filename: built.filename,
      bytes: built.content.length,
    };
  }

  clearVault() {
    const removed = this.vault.length;
    this.vault = [];
    safeWriteVault(this.vault);
    this.notify();
    return { ok: true, removedCount: removed };
  }
}

export class App {
  static page = new ClauseCompassPage();

  static init() {
    if (typeof document === "undefined") return;
    App.bindTabs();
    App.initAnalyzer();
    App.initIndexAndComparator();
    App.initVaultAndInterop();
    App.page.onChange(() => {
      App.renderAnalysis();
      App.renderVault();
    });
    // Render any existing persisted vault entries immediately
    App.renderVault();
    // Auto-load first sample text into the analyzer input so visitors can test in 1 click
    const input = document.querySelector("#terms-input");
    const title = document.querySelector("#terms-title");
    if (input && !input.value) {
      input.value = SAMPLE_CLAUSES[1].text;
      if (title) title.value = SAMPLE_CLAUSES[1].title;
    }
  }

  static bindTabs() {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    for (const tab of tabs) {
      tab.addEventListener("click", () => {
        for (const t of tabs) {
          const active = t === tab;
          t.setAttribute("aria-selected", active ? "true" : "false");
          t.classList.toggle("active", active);
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !active;
        }
      });
    }
  }

  static initAnalyzer() {
    const sampleContainer = document.querySelector("#sample-buttons");
    const titleInput = document.querySelector("#terms-title");
    const termsInput = document.querySelector("#terms-input");
    const redactToggle = document.querySelector("#redact-toggle");
    const analyzeBtn = document.querySelector("#analyze-btn");
    const saveBtn = document.querySelector("#save-vault-btn");
    const exportBtn = document.querySelector("#export-current-btn");
    const status = document.querySelector("#analyzer-status");

    for (const sample of SAMPLE_CLAUSES) {
      sampleContainer.append(
        el("button", {
          type: "button",
          className: "pill-btn",
          textContent: sample.label,
          onClick: async () => {
            titleInput.value = sample.title;
            termsInput.value = sample.text;
            await App.runAnalyze();
          },
        })
      );
    }

    App.runAnalyze = async () => {
      status.textContent = "Analyzing locally…";
      const res = await App.page.analyzeText(termsInput.value, {
        redactPii: redactToggle.checked,
        title: titleInput.value,
      });
      if (!res.ok) {
        status.textContent = res.reason;
        return;
      }
      const piiNote = res.piiTotal
        ? ` Detected ${res.piiTotal} PII token(s)${res.redactedApplied ? " (redacted locally)" : ""}.`
        : "";
      status.textContent = `Analysis complete — Grade ${res.grade} (${res.overallScore}/100), ${res.findings.length} finding(s).${piiNote}`;
    };

    analyzeBtn.addEventListener("click", App.runAnalyze);

    saveBtn.addEventListener("click", async () => {
      const label = titleInput.value.trim() || `Audit ${new Date().toLocaleDateString()}`;
      const res = await App.page.saveVaultEntry({ title: label });
      status.textContent = res.ok
        ? `Saved "${res.entry.title}" to your local vault (${res.vaultCount} total).`
        : res.reason;
    });

    exportBtn.addEventListener("click", () => {
      const res = App.page.exportReport({ format: "json" });
      status.textContent = res.ok
        ? `Exported ${res.filename} (${res.bytes} bytes).`
        : res.reason;
    });
  }

  static renderAnalysis() {
    const output = document.querySelector("#analysis-output");
    const saveBtn = document.querySelector("#save-vault-btn");
    const exportBtn = document.querySelector("#export-current-btn");
    const res = App.page.lastAnalysis;
    if (!output) return;
    if (!res) {
      output.hidden = true;
      if (saveBtn) saveBtn.disabled = true;
      if (exportBtn) exportBtn.disabled = true;
      return;
    }
    output.hidden = false;
    if (saveBtn) saveBtn.disabled = false;
    if (exportBtn) exportBtn.disabled = false;

    const gradeEl = document.querySelector("#result-grade");
    gradeEl.textContent = res.grade;
    gradeEl.className = `grade-badge grade-${res.grade}`;

    document.querySelector("#result-score").textContent = String(res.overallScore);
    const verdictEl = document.querySelector("#result-ai-verdict");
    verdictEl.textContent = `AI: ${res.aiVerdict}`;
    verdictEl.className = `verdict-chip verdict-${res.aiVerdict}`;

    document.querySelector("#result-stats").textContent =
      `${res.wordCount} words · ${res.sentenceCount} sentences · ${res.piiTotal} PII token(s) detected`;
    document.querySelector("#result-sha256").textContent = res.fingerprintSha256;

    const bars = document.querySelector("#category-bars");
    bars.innerHTML = "";
    for (const cat of CATEGORIES) {
      const score = res.categoryScores[cat.id] ?? 100;
      const cls = score >= 80 ? "" : score >= 55 ? "bar-mid" : "bar-low";
      bars.append(
        el("div", { className: "bar-row" }, [
          el("div", { className: "bar-top" }, [
            el("span", { textContent: cat.label }),
            el("span", { textContent: `${score}/100` }),
          ]),
          el("div", { className: "bar-track" }, [
            el("div", { className: `bar-fill ${cls}`, style: `width: ${score}%` }),
          ]),
        ])
      );
    }

    const checklist = document.querySelector("#result-checklist");
    checklist.innerHTML = "";
    for (const item of res.actionChecklist) {
      checklist.append(el("li", { textContent: item }));
    }

    document.querySelector("#findings-count").textContent = String(res.findings.length);
    const list = document.querySelector("#findings-list");
    list.innerHTML = "";
    if (!res.findings.length) {
      list.append(el("p", { className: "muted small", textContent: "No strong risk or protective clauses matched our pattern rules. Verify full official terms manually." }));
      return;
    }
    for (const f of res.findings) {
      list.append(
        el("article", { className: `finding-card finding-${f.severity}` }, [
          el("div", { className: "finding-top" }, [
            el("strong", { textContent: f.label }),
            el("span", { className: `sev-pill sev-${f.severity}`, textContent: f.severity }),
          ]),
          el("p", { className: "small muted", textContent: f.explanation }),
          el("blockquote", { className: "finding-quote", textContent: `"${f.quote}"` }),
        ])
      );
    }
  }

  static initIndexAndComparator() {
    const searchInput = document.querySelector("#index-search");
    const filterContainer = document.querySelector("#policy-filters");
    const selA = document.querySelector("#compare-a");
    const selB = document.querySelector("#compare-b");
    const compareBtn = document.querySelector("#compare-btn");

    const filterOptions = [
      { id: "all", label: "All (20)" },
      { id: "permitted", label: "AI Permitted" },
      { id: "permitted_with_disclosure", label: "Disclosure / Validation" },
      { id: "restricted", label: "Restricted" },
      { id: "prohibited", label: "Prohibited" },
    ];

    for (const opt of filterOptions) {
      filterContainer.append(
        el("button", {
          type: "button",
          className: `pill-btn ${opt.id === "all" ? "active" : ""}`,
          "data-policy": opt.id,
          textContent: opt.label,
          onClick: () => {
            App.page.activePolicyFilter = opt.id;
            for (const b of filterContainer.querySelectorAll(".pill-btn")) {
              b.classList.toggle("active", b.getAttribute("data-policy") === opt.id);
            }
            App.renderServices();
          },
        })
      );
    }

    searchInput.addEventListener("input", () => {
      App.page.searchQuery = searchInput.value;
      App.renderServices();
    });

    for (const svc of SERVICES) {
      selA.append(el("option", { value: svc.id, textContent: svc.name }));
      selB.append(el("option", { value: svc.id, textContent: svc.name }));
    }
    selA.value = "github";
    selB.value = "wordfence";

    compareBtn.addEventListener("click", () => App.renderComparison(selA.value, selB.value));
    App.renderServices();
    App.renderComparison(selA.value, selB.value);
  }

  static renderServices() {
    const grid = document.querySelector("#services-grid");
    grid.innerHTML = "";
    const filtered = listServicesFiltered({
      aiPolicy: App.page.activePolicyFilter,
      query: App.page.searchQuery,
    });
    if (!filtered.length) {
      grid.append(el("p", { className: "muted", textContent: "No platforms match the current filter." }));
      return;
    }
    for (const svc of filtered) {
      const label = POLICY_LEVELS[svc.aiAutomationPolicy]?.label || svc.aiAutomationPolicy;
      const card = el(
        "button",
        {
          type: "button",
          className: `service-card ${App.page.selectedServiceId === svc.id ? "selected" : ""}`,
          onClick: () => {
            App.page.selectedServiceId = svc.id;
            App.renderServices();
            App.renderServiceDetail(svc);
          },
        },
        [
          el("div", { className: "service-card-head" }, [
            el("div", {}, [
              el("h4", { textContent: svc.name }),
              el("div", { className: "service-cat", textContent: svc.category }),
            ]),
          ]),
          el("span", { className: `policy-tag policy-${svc.aiAutomationPolicy}`, textContent: label }),
        ]
      );
      grid.append(card);
    }
  }

  static renderServiceDetail(svc) {
    const box = document.querySelector("#service-detail");
    box.hidden = false;
    box.innerHTML = "";
    box.append(
      el("h3", { textContent: `${svc.name} — ${POLICY_LEVELS[svc.aiAutomationPolicy]?.label || svc.aiAutomationPolicy}` }),
      el("p", { textContent: svc.aiSummary }),
      el("p", { className: "small muted" }, [
        `Category: ${svc.category} · Snapshot date: ${svc.lastVerified} · `,
        el("a", {
          href: svc.officialTermsUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          textContent: "Official Terms ↗",
        }),
      ]),
      el("strong", { className: "small", textContent: "Key Obligations" }),
      el("ul", {}, svc.keyObligations.map((x) => el("li", { textContent: x }))),
      el("strong", { className: "small", textContent: "Red Flags / Watch-Outs" }),
      el("ul", {}, svc.redFlags.map((x) => el("li", { textContent: x }))),
      el("p", { className: "small" }, [el("strong", { textContent: "Data & IP Rights: " }), svc.dataRightsSummary]),
      el("p", { className: "small" }, [el("strong", { textContent: "Disputes: " }), svc.disputeSummary]),
      el("button", {
        type: "button",
        className: "btn btn-secondary",
        textContent: "Send sample excerpt to Analyzer",
        onClick: async () => {
          document.querySelector("#terms-title").value = `${svc.name} — Policy Excerpt`;
          document.querySelector("#terms-input").value = svc.sampleClauseExcerpt;
          document.querySelector("#tab-analyzer").click();
          await App.runAnalyze();
        },
      })
    );
  }

  static renderComparison(idA, idB) {
    const out = document.querySelector("#compare-output");
    const cmp = App.page.compareTwoServices(idA, idB);
    out.hidden = false;
    out.innerHTML = "";
    if (!cmp.ok) {
      out.append(el("p", { className: "muted", textContent: cmp.reason }));
      return;
    }
    const [a, b] = cmp.services;
    const rows = cmp.comparisonRows.map((row) =>
      el("tr", {}, [
        el("th", { scope: "row", textContent: row.dimension }),
        el("td", { textContent: row[a.id] }),
        el("td", { textContent: row[b.id] }),
      ])
    );
    out.append(
      el("table", { className: "compare-table" }, [
        el("thead", {}, [
          el("tr", {}, [
            el("th", { textContent: "Dimension" }),
            el("th", { textContent: a.name }),
            el("th", { textContent: b.name }),
          ]),
        ]),
        el("tbody", {}, rows),
      ])
    );
  }

  static initVaultAndInterop() {
    const status = document.querySelector("#vault-status");
    document.querySelector("#vault-export-btn").addEventListener("click", () => {
      const res = App.page.exportReport({ format: "json" });
      status.textContent = res.ok ? `Exported ${res.filename}.` : res.reason;
    });
    document.querySelector("#vault-export-md-btn").addEventListener("click", () => {
      const res = App.page.exportReport({ format: "markdown" });
      status.textContent = res.ok ? `Exported ${res.filename}.` : res.reason;
    });
    document.querySelector("#vault-clear-btn").addEventListener("click", () => {
      if (!App.page.vault.length) {
        status.textContent = "Your vault is already empty.";
        return;
      }
      if (window.confirm(`Permanently clear ${App.page.vault.length} saved audit entries from this browser?`)) {
        const res = App.page.clearVault();
        status.textContent = `Cleared ${res.removedCount} saved audit entries.`;
      }
    });
    document.querySelector("#copy-url-btn").addEventListener("click", async () => {
      const urlInput = document.querySelector("#self-network-url");
      try {
        await navigator.clipboard.writeText(urlInput.value);
        status.textContent = "Copied ClauseCompass peer network URL.";
      } catch {
        urlInput.select();
        status.textContent = "Select and copy the URL above.";
      }
    });
  }

  static renderVault() {
    const container = document.querySelector("#vault-list");
    if (!container) return;
    container.innerHTML = "";
    if (!App.page.vault.length) {
      container.append(
        el("p", {
          className: "muted small",
          textContent: "No saved audits yet. Run the Clause Analyzer and click 'Save to vault', or ask the assistant to save one.",
        })
      );
      return;
    }
    for (const entry of App.page.vault) {
      const checks = entry.checklist.map((item, idx) =>
        el("li", {}, [
          el("label", { className: item.done ? "done" : "" }, [
            el("input", {
              type: "checkbox",
              ...(item.done ? { checked: "checked" } : {}),
              onChange: (e) => App.page.toggleChecklistItem(entry.id, idx, e.target.checked),
            }),
            el("span", { textContent: item.label }),
          ]),
        ])
      );
      container.append(
        el("article", { className: "vault-entry" }, [
          el("div", { className: "vault-entry-head" }, [
            el("div", {}, [
              el("strong", { textContent: entry.title }),
              el("span", { className: "small muted", textContent: ` · ${entry.savedAt.slice(0, 10)}` }),
            ]),
            el("span", { className: `sev-pill sev-${entry.grade === "A" || entry.grade === "B" ? "positive" : entry.grade === "C" ? "medium" : "high"}`, textContent: `${entry.grade} (${entry.overallScore}/100)` }),
          ]),
          el("p", { className: "fingerprint" }, [
            "SHA-256: ",
            el("code", { textContent: entry.fingerprintSha256 }),
          ]),
          el("ul", { className: "vault-checks" }, checks),
        ])
      );
    }
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", App.init);
  } else {
    App.init();
  }
}
