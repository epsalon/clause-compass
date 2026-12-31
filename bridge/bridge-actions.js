// Public read-only actions shared with other Open Agentic Web sites via the action bridge.
// Loaded in a hidden iframe on ClauseCompass's origin by bridge/action-bridge.html.
// Never exposes the visitor's local audit vault or any write/irreversible actions.
import { POLICY_LEVELS, findServiceById, listServicesFiltered } from "../data/services.js";
import { analyzeTermsText, DISCLAIMER } from "../analyzer.js";

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.listServicesAction());
    actions.register(BridgeActions.lookupServiceAction());
    actions.register(BridgeActions.analyzeTermsAction());
  }

  static listServicesAction() {
    return {
      name: "list_indexed_services",
      description: "List or filter the 20 publicly indexed developer, AI, bug-bounty, and hackathon platforms by category, AI policy tier, or keyword. Read-only public data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: { type: "string", maxLength: 60 },
          aiPolicy: {
            type: "string",
            enum: ["all", "permitted", "permitted_with_disclosure", "restricted", "prohibited"],
          },
          query: { type: "string", maxLength: 100 },
        },
      },
      execute: (args = {}) => ({
        ok: true,
        count: listServicesFiltered(args).length,
        services: listServicesFiltered(args).map((s) => ({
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
      }),
    };
  }

  static lookupServiceAction() {
    return {
      name: "lookup_service_policy",
      description: "Look up public AI/automation policy details, key obligations, red flags, data rights, and official Terms URL for one indexed platform. Read-only.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["serviceId"],
        properties: {
          serviceId: { type: "string", maxLength: 80 },
        },
      },
      execute: (args) => {
        const svc = findServiceById(args.serviceId);
        if (!svc) {
          return { ok: false, reason: `Unknown service "${args.serviceId}".` };
        }
        return {
          ok: true,
          service: {
            ...svc,
            aiPolicyLabel: POLICY_LEVELS[svc.aiAutomationPolicy]?.label || svc.aiAutomationPolicy,
          },
          disclaimer: DISCLAIMER,
        };
      },
    };
  }

  static analyzeTermsAction() {
    return {
      name: "analyze_terms_text",
      description: "Deterministically scan Terms-of-Use or contest-rules text across 8 risk dimensions (with optional local PII redaction) and return a SHA-256 fingerprint, score, grade, cited quotes, and checklist. Read-only; stores nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: { type: "string", minLength: 10, maxLength: 50000 },
          redactPii: { type: "boolean" },
        },
      },
      execute: (args) => analyzeTermsText(args.text, { redactPii: args.redactPii !== false }),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
