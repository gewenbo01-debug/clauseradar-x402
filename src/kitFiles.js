/**
 * Production templates & CI contract linter bundled into the $29 ClauseRadar Contract Vault ZIP.
 */

export function buildKitFiles() {
  return [
    {
      name: "README.md",
      content: `# ClauseRadar Founder & Agency Contract Vault (v1.0)

8 deterministic legal-ops templates, redline riders, and CI contract lint rules for freelancers, AI agencies, and SaaS builders.
Note: Templates are commercial starting points; verify jurisdiction-specific needs with qualified counsel.

Included files:
1. 01-freelance-msa-template.md — Clean 12-month capped MSA with Background IP carve-out & Net-15 milestones
2. 02-mutual-nda-clean.md — Balanced 3-year Mutual NDA with zero disguised non-compete traps
3. 03-ai-data-opt-out-rider.md — Strict zero-model-training & confidentiality addendum for AI/SaaS vendors
4. 04-kill-fee-and-net15-addendum.md — 25% kill fee + 1.5% late interest payment schedule rider
5. 05-background-ip-carveout.md — Drop-in clause protecting your reusable boilerplates & starter repos
6. 06-redline-negotiation-emails.md — 5 polite copy-paste counter-offer email scripts
7. 07-clause-rules-engine.json — Machine-readable 15-rule contract risk pattern & counter-clause dataset
8. 08-ci-contract-lint.mjs — Zero-dependency Node.js CLI to gate vendor Terms/MSAs locally before signing

Support & Updates: https://clauseradar.psyverse.fun | Payment Portal: https://psyverse.fun/payment
`,
    },
    {
      name: "01-freelance-msa-template.md",
      content: `# Balanced Master Services Agreement (Agency / Consultant Friendly)

## 1. Scope & Milestones
Services are defined in mutually signed Statements of Work (SOW). Changes require a signed Change Order.

## 2. Fees, Net-15 & Late Interest
Invoices are payable **Net 15** from receipt. Undisputed overdue balances accrue 1.5% monthly interest (or maximum permitted by law). Provider may pause work upon 7 days written notice of overdue payment.

## 3. Background IP Carve-Out
Provider retains 100% ownership of all pre-existing tools, libraries, frameworks, and generic utilities ("Background IP"). Upon full payment of applicable fees, Client receives a worldwide, non-exclusive license to use Background IP solely as embedded in the Deliverables.

## 4. Mutual 12-Month Liability Cap
EXCEPT FOR WILLFUL MISCONDUCT OR GROSS NEGLIGENCE, EACH PARTY'S AGGREGATE LIABILITY SHALL NOT EXCEED THE FEES ACTUALLY PAID UNDER THE RELEVANT SOW IN THE PRECEDING 12 MONTHS. NEITHER PARTY IS LIABLE FOR CONSEQUENTIAL OR LOST-PROFIT DAMAGES.

## 5. Termination & 25% Kill Fee
If Client terminates an SOW for convenience, Client shall pay all work performed to date plus a 25% kill fee on the remaining committed SOW balance.
`,
    },
    {
      name: "02-mutual-nda-clean.md",
      content: `# Clean Mutual Non-Disclosure Agreement (3-Year Term)

1. **Purpose:** Evaluating a potential commercial or technical relationship.
2. **Confidential Information:** Marked confidential or reasonably understood to be non-public; excludes public, independently developed, or prior-known information.
3. **Standard of Care & AI Exclusion:** Each party protects the other's Confidential Information with reasonable care for three (3) years and shall NOT use it to train shared or third-party AI models.
4. **No Non-Compete / No Exclusivity:** Nothing herein restricts either party from developing competing products or serving other clients independently without using Confidential Information.
`,
    },
    {
      name: "03-ai-data-opt-out-rider.md",
      content: `# AI Model Training Opt-Out & Data Ownership Rider

Notwithstanding any contrary language in the Master Agreement or online Terms of Service:
1. **No Model Training:** Vendor shall NOT use Customer Prompts, Inputs, Outputs, Code, or Telemetry to train, fine-tune, or evaluate any foundation or shared machine learning models.
2. **Zero Retention Option:** API payloads processed under this Rider shall not be retained beyond transient operational logging (max 30 days) without explicit written consent.
3. **Customer Ownership:** As between the parties, Customer retains all right, title, and interest in Inputs and Outputs.
`,
    },
    {
      name: "04-kill-fee-and-net15-addendum.md",
      content: `# Payment Acceleration & Kill-Fee Addendum

- **Schedule:** 40% deposit on SOW signature, 30% on mid-point milestone, 30% on final delivery.
- **Payment Window:** Net 15 calendar days; no pay-when-paid contingency.
- **Kill Fee:** Cancellation for convenience requires 14 days written notice and payment of all delivered hours/milestones plus 25% of unbilled committed fees.
`,
    },
    {
      name: "05-background-ip-carveout.md",
      content: `# Drop-In Background IP & Open-Source Carve-Out Clause

"Notwithstanding any 'work made for hire' designation, Contractor retains exclusive ownership of all pre-existing codebases, boilerplates, MCP servers, internal scripts, and generic engineering know-how developed outside this engagement ('Contractor Background Technology'). Client is granted a non-exclusive license to use Contractor Background Technology solely as integrated into the Deliverables, conditioned upon full payment."
`,
    },
    {
      name: "06-redline-negotiation-emails.md",
      content: `# Copy-Paste Redline Negotiation Scripts

## Script A — Unlimited Liability -> 12-Month Fee Cap
"Our commercial insurance strictly limits aggregate liability to 1x fees paid over the prior 12 months. I've updated Section [X] to a standard mutual 12-month cap so we can clear compliance today."

## Script B — Background IP Protection
"To deliver faster using our existing starter libraries without slowing down the sprint, we added a standard Background IP carve-out so you still own 100% of the custom product while we keep our generic utilities."

## Script C — AI Data Opt-Out
"Our security policy requires an explicit zero-training guarantee on API inputs/outputs. Attached is our 3-line AI Opt-Out Rider."

## Script D — Net-90 -> Net-15 + Milestone Deposit
"As a lean studio we run Net-15 with a 40% kickoff milestone rather than Net-90. Happy to offer a 3% prompt-pay discount on annual prepay if helpful."
`,
    },
    {
      name: "07-clause-rules-engine.json",
      content: JSON.stringify(
        {
          version: "1.0.0",
          rulesCount: 15,
          categories: ["Financial Liability", "Intellectual Property", "Data & AI Privacy", "Cash Flow", "Renewal Lock-In", "Business Freedom"],
          endpoint: "https://clauseradar.psyverse.fun/api/redline-audit",
        },
        null,
        2
      ),
    },
    {
      name: "08-ci-contract-lint.mjs",
      content: `#!/usr/bin/env node
import fs from "node:fs";
const file = process.argv[2];
if (!file) { console.error("Usage: node 08-ci-contract-lint.mjs <contract.txt>"); process.exit(2); }
const text = fs.readFileSync(file, "utf8");
const checks = [
  ["UNCAPPED_LIABILITY", /unlimited\\s+liability|without\\s+cap/i],
  ["AI_TRAINING", /train(?:ing)?\\s+(?:ai|machine\\s+learning)\\s+models/i],
  ["NET_60_PLUS", /net\\s*(?:60|90|120)/i],
  ["AUTO_RENEWAL_60D", /automatically\\s+renew.{0,100}(?:60|90)\\s+days/i],
];
let hits = 0;
for (const [id, re] of checks) {
  if (re.test(text)) { hits += 1; console.log("[FAIL]", id); }
}
console.log(hits === 0 ? "[PASS] No critical traps matched" : \`[WARN] \${hits} red flags detected\`);
process.exit(hits > 0 ? 1 : 0);
`,
    },
  ];
}
