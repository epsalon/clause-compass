// Registers ClauseCompass operations with the Open Agentic Web browser runtime.
// Loaded through agent-manifest.json ("actions.module").
// Shares live state with app.js via the exported App.page facade.
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.listIndexedServicesAction());
    actions.register(SiteActions.lookupServicePolicyAction());
    actions.register(SiteActions.analyzeTermsTextAction());
    actions.register(SiteActions.compareServicesAction());
    actions.register(SiteActions.getAuditVaultAction());
    actions.register(SiteActions.saveAuditEntryAction());
    actions.register(SiteActions.toggleChecklistItemAction());
    actions.register(SiteActions.exportComplianceReportAction());
    actions.register(SiteActions.clearAuditVaultAction());
  }

  static listIndexedServicesAction() {
    return {
      name: "list_indexed_services",
      description: "List or filter the 20 indexed developer, AI, bug-bounty, and hackathon platforms by category, AI/automation policy tier, or search keyword. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: {
            type: "string",
            maxLength: 60,
            description: "Optional category substring, e.g. 'Bug Bounty', 'AI Provider', 'Infrastructure', 'Hackathons'.",
          },
          aiPolicy: {
            type: "string",
            enum: ["all", "permitted", "permitted_with_disclosure", "restricted", "prohibited"],
            description: "Optional AI/automation policy filter.",
          },
          query: {
            type: "string",
            maxLength: 100,
            description: "Optional keyword search across names, summaries, obligations, and red flags.",
          },
        },
      },
      execute: (args = {}) => App.page.listServices(args),
    };
  }

  static lookupServicePolicyAction() {
    return {
      name: "lookup_service_policy",
      description: "Look up the full indexed AI/automation policy summary, obligations, red flags, data rights, dispute summary, and official Terms URL for one platform by id or name.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["serviceId"],
        properties: {
          serviceId: {
            type: "string",
            maxLength: 80,
            description: "Platform id or name from list_indexed_services (e.g. 'github', 'wordfence', 'devpost').",
          },
        },
      },
      execute: (args) => App.page.lookupService(args.serviceId),
    };
  }

  static analyzeTermsTextAction() {
    return {
      name: "analyze_terms_text",
      description: "Run deterministic 8-dimension clause analysis (AI/automation, IP license, arbitration, termination, unilateral changes, billing, liability, privacy) on supplied Terms/EULA/rules text. Computes SHA-256 fingerprint, score (0-100), grade (A-F), findings with exact quotes, and compliance checklist.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: {
            type: "string",
            minLength: 10,
            maxLength: 50000,
            description: "Terms of Use, EULA, or contest rules text to analyze.",
          },
          redactPii: {
            type: "boolean",
            description: "When true, redact emails, phone numbers, card/SSN-like digits, and @handles before analysis output.",
          },
        },
      },
      execute: (args) => App.page.analyzeText(args.text, { redactPii: Boolean(args.redactPii) }),
    };
  }

  static compareServicesAction() {
    return {
      name: "compare_services",
      description: "Compare two indexed platforms side-by-side across AI/automation stance, data rights, disputes, red flags, and official Terms URLs.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["serviceIdA", "serviceIdB"],
        properties: {
          serviceIdA: {
            type: "string",
            maxLength: 80,
            description: "First platform id or name.",
          },
          serviceIdB: {
            type: "string",
            maxLength: 80,
            description: "Second platform id or name.",
          },
        },
      },
      execute: (args) => App.page.compareTwoServices(args.serviceIdA, args.serviceIdB),
    };
  }

  static getAuditVaultAction() {
    return {
      name: "get_audit_vault",
      description: "Read the visitor's browser-local audit vault entries, current active analysis snapshot, and compliance checklist items.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      execute: () => App.page.getVaultState(),
    };
  }

  static saveAuditEntryAction() {
    return {
      name: "save_audit_entry",
      description: "Save an audit entry (either the latest analyzed text on the page, or newly supplied text) into the visitor's local browser vault.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title"],
        properties: {
          title: {
            type: "string",
            minLength: 1,
            maxLength: 120,
            description: "Short label for this saved audit.",
          },
          text: {
            type: "string",
            maxLength: 50000,
            description: "Optional policy text to analyze and save; omit to save the currently analyzed text on the page.",
          },
          redactPii: {
            type: "boolean",
            description: "Redact PII locally before storing.",
          },
        },
      },
      execute: (args) => App.page.saveVaultEntry(args),
    };
  }

  static toggleChecklistItemAction() {
    return {
      name: "toggle_checklist_item",
      description: "Mark a compliance checklist item inside a saved vault entry as done or not done.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["entryId", "itemIndex", "done"],
        properties: {
          entryId: {
            type: "string",
            maxLength: 60,
            description: "Entry id from get_audit_vault.",
          },
          itemIndex: {
            type: "integer",
            minimum: 0,
            maximum: 50,
            description: "Zero-based checklist item index.",
          },
          done: {
            type: "boolean",
            description: "New completion status.",
          },
        },
      },
      execute: (args) => App.page.toggleChecklistItem(args.entryId, args.itemIndex, args.done),
    };
  }

  static exportComplianceReportAction() {
    return {
      name: "export_compliance_report",
      description: "Download a compliance audit receipt (JSON or Markdown) with SHA-256 fingerprint from the current audit or vault. The browser asks the visitor to confirm before downloading.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          format: {
            type: "string",
            enum: ["json", "markdown"],
            description: "Export format (defaults to json).",
          },
          entryId: {
            type: "string",
            maxLength: 60,
            description: "Optional vault entry id to export; omit to export the full vault and active analysis.",
          },
        },
      },
      execute: (args = {}) => App.page.exportReport(args),
    };
  }

  static clearAuditVaultAction() {
    return {
      name: "clear_audit_vault",
      description: "Permanently delete all saved entries from the visitor's browser-local audit vault. The browser asks the visitor to confirm first.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      execute: () => App.page.clearVault(),
    };
  }
}

export const registerActions = SiteActions.registerActions;
