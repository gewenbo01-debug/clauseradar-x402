/**
 * Deterministic 15-rule Contract, MSA, NDA & AI-Terms Red-Flag Analyzer
 * with SSRF-safe public URL fetcher and copy-paste Redline Counter-Clauses.
 * Note: Deterministic risk linting tool, not legal advice.
 */

import dns from "node:dns/promises";
import net from "node:net";

const MAX_FETCH_BYTES = 260_000;
const FETCH_TIMEOUT_MS = 9000;

export const SAMPLE_CONTRACTS = {
  "saas-msa": {
    label: "Risky Client MSA + AI Terms Sample",
    text: `MASTER SERVICES AND SAAS AGREEMENT
1. Services & AI Improvement: Vendor and Client agree that Provider may use Customer Inputs, prompts, and deliverables on a perpetual, irrevocable, worldwide, royalty-free basis to train and improve artificial intelligence and machine learning models.
2. Intellectual Property: All work product, source code, tools, and inventions conceived before or during the term shall be deemed work made for hire and assigned exclusively to Client.
3. Payment Terms: Client shall pay undisputed invoices within Net 90 days following receipt. Client may withhold disputed portions indefinitely without interest.
4. Term & Renewal: This Agreement automatically renews for successive 12-month terms unless Contractor provides written notice of non-renewal at least 90 days prior to expiration.
5. Termination: Client may terminate this Agreement for convenience at any time upon 5 days notice with no obligation to pay uncompleted milestones or cancellation fees.
6. Liability & Indemnification: Contractor shall have unlimited liability and shall indemnify and hold harmless Client from any and all claims without cap, including consequential damages.
7. Non-Compete: For 24 months following termination, Contractor shall not directly or indirectly provide competing software or AI services in the same industry.
8. Modifications: Client reserves the right to modify pricing and these terms at any time in its sole discretion.`,
  },
  "clean-mutual-nda": {
    label: "Clean Mutual NDA Sample",
    text: `MUTUAL NON-DISCLOSURE AGREEMENT
1. Confidential Information: Each party agrees to protect the other party's Confidential Information with reasonable care for three (3) years from disclosure.
2. Background IP: Each party retains sole ownership of its pre-existing intellectual property and general know-how.
3. Liability Cap: Except for willful misconduct, each party's aggregate liability under this Agreement shall not exceed the fees paid in the preceding twelve (12) months, and neither party is liable for indirect or consequential damages.
4. Payment: Any agreed SOW fees are payable Net 15 upon milestone acceptance.
5. AI Opt-Out: Neither party shall use the other party's Confidential Information to train public or third-party AI models.`,
  },
};

const CLAUSE_RULES = [
  {
    id: "UNCAPPED_LIABILITY",
    title: "Unlimited or Uncapped Liability Exposure",
    severity: "CRITICAL",
    penalty: 22,
    category: "Financial Liability",
    pattern:
      /(unlimited\s+liability|liability[^.\n]{0,90}(?:without\s+cap|shall\s+not\s+be\s+limited|uncapped)|(?:including|liable\s+for)\s+consequential\s+damages)/i,
    whyItHurts:
      "Exposes your personal or company assets beyond the contract value; a single dispute on a $10k contract can trigger six-figure claims.",
    redline:
      'Replace with: "EXCEPT FOR GROSS NEGLIGENCE OR WILLFUL MISCONDUCT, EACH PARTY\'S AGGREGATE LIABILITY UNDER THIS AGREEMENT SHALL NOT EXCEED THE TOTAL FEES ACTUALLY PAID IN THE PRECEDING 12 MONTHS. NEITHER PARTY SHALL BE LIABLE FOR INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES."',
  },
  {
    id: "IP_CONTAMINATION",
    title: "Background IP Contamination / Overbroad Work-for-Hire",
    severity: "CRITICAL",
    penalty: 20,
    category: "Intellectual Property",
    pattern:
      /(?:all\s+(?:work\s+product|inventions|code|deliverables|tools)[^.\n]{0,100}(?:conceived\s+before|pre-?existing|work\s+made\s+for\s+hire)|assign(?:s|ed)?\s+all\s+right,\s*title,\s*and\s*interest[^.\n]{0,80}without\s+exception)/i,
    whyItHurts:
      "Transfers ownership of your reusable libraries, boilerplates, and pre-existing frameworks to one client.",
    redline:
      'Add carve-out: "Contractor retains sole ownership of all pre-existing tools, libraries, and generic utilities (\'Background IP\'). Client receives a non-exclusive, perpetual license to Background IP strictly as embedded in the final Deliverables upon full payment."',
  },
  {
    id: "AI_DATA_TRAINING",
    title: "AI Model Training & Perpetual Data Rights",
    severity: "CRITICAL",
    penalty: 18,
    category: "Data & AI Privacy",
    pattern:
      /(?:train(?:ing)?(?:\s+and\s+improv(?:e|ing))?\s+(?:any\s+)?(?:artificial\s+intelligence|ai|machine\s+learning|ml|foundation|generative)(?:\s+(?:or|and)\s+(?:machine\s+learning|ml|ai))?\s+models|(?:use|process)\s+customer\s+(?:data|inputs|prompts|outputs|content)[^.\n]{0,140}(?:improve|train)\s+(?:our\s+|any\s+)?(?:services|models|algorithms))/i,
    whyItHurts:
      "Allows the vendor to feed your proprietary prompts, client data, or code into shared ML training pipelines.",
    redline:
      'Replace with: "Provider shall NOT use Customer Inputs, Outputs, or Confidential Data to train, fine-tune, or improve any artificial intelligence or machine learning models unless explicitly authorized in a signed Addendum."',
  },
  {
    id: "AUTO_RENEWAL_TRAP",
    title: "Locked Auto-Renewal Window (60–90+ Days Notice)",
    severity: "HIGH",
    penalty: 14,
    category: "Renewal Lock-In",
    pattern:
      /(?:automatically\s+renew(?:s)?[^.\n]{0,120}(?:45|60|90|120)\s+days\s+prior|evergreen\s+renewal[^.\n]{0,80}notice)/i,
    whyItHurts:
      "Missing a narrow 60–90 day cancellation window locks you into another full annual billing cycle automatically.",
    redline:
      'Replace with: "This Agreement shall NOT auto-renew without written confirmation, or may be cancelled for non-renewal with at least 15 days notice prior to expiration (with a 30-day advance reminder from Provider)."',
  },
  {
    id: "BROAD_NON_COMPETE",
    title: "Overbroad Non-Compete or Category Exclusivity",
    severity: "HIGH",
    penalty: 14,
    category: "Business Freedom",
    pattern:
      /(?:non-?compete|shall\s+not\s+(?:directly\s+or\s+indirectly\s+)?(?:provide|engage|build|develop)\s+competing|exclusive\s+services\s+in\s+the\s+same\s+industry)/i,
    whyItHurts:
      "Blocks you from serving future clients or shipping your own SaaS products in an entire market segment.",
    redline:
      'Replace with: "Nothing in this Agreement restricts Contractor from providing software, AI, or consulting services to other clients, provided Contractor does not disclose or reuse Client\'s Confidential Information."',
  },
  {
    id: "ONE_SIDED_INDEMNITY",
    title: "Uncapped One-Sided Indemnification",
    severity: "HIGH",
    penalty: 12,
    category: "Financial Liability",
    pattern:
      /(?:indemnify\s+and\s+hold\s+harmless[^.\n]{0,100}(?:any\s+and\s+all\s+claims|without\s+cap|all\s+losses)|solely\s+indemnify)/i,
    whyItHurts:
      "Forces you to pay the counterparty's legal defense bills even for claims partially caused by their own misuse.",
    redline:
      'Replace with: "Indemnification obligations shall be mutual, limited strictly to third-party IP infringement or bodily injury directly caused by the indemnifying party, subject to the overall 12-month Liability Cap and prompt written notice."',
  },
  {
    id: "NET_60_90_DELAY",
    title: "Net-60 / Net-90+ Payment Delay or Withholding",
    severity: "HIGH",
    penalty: 12,
    category: "Cash Flow",
    pattern:
      /(?:net\s*(?:60|75|90|120)|within\s+(?:60|75|90|120)\s+days|pay-?when-?paid|withhold[^.\n]{0,60}without\s+interest)/i,
    whyItHurts:
      "Turns you into an interest-free lender for 2–4 months and lets the buyer stall invoices arbitrarily.",
    redline:
      'Replace with: "Invoices are payable Net 15 from invoice date. Undisputed amounts past due accrue 1.5% monthly late interest (or maximum legal rate), and Contractor may pause work after 7 days notice on overdue balances."',
  },
  {
    id: "UNILATERAL_CHANGES",
    title: "Unilateral Pricing or Terms Modification",
    severity: "HIGH",
    penalty: 12,
    category: "Contract Stability",
    pattern:
      /(?:modify|change|amend|update)\s+(?:pricing|fees|these\s+terms|this\s+agreement)[^.\n]{0,80}(?:at\s+any\s+time|sole\s+discretion|without\s+(?:prior\s+)?notice)/i,
    whyItHurts:
      "Counterparty can raise prices or rewrite liability rules mid-contract without giving you a clean exit.",
    redline:
      'Replace with: "No amendment or fee increase is binding unless signed in writing by both parties (or with 30 days advance notice giving Customer the right to terminate for a pro-rata refund)."',
  },
  {
    id: "MISSING_KILL_FEE",
    title: "Termination for Convenience Without Kill Fee",
    severity: "MEDIUM",
    penalty: 10,
    category: "Cash Flow",
    pattern:
      /(?:terminate[^.\n]{0,60}for\s+convenience[^.\n]{0,110}(?:no\s+obligation|without\s+(?:penalty|fee|liability)|no\s+cancellation\s+fee))/i,
    whyItHurts:
      "Client can cancel mid-sprint after you turned down other work, leaving you unpaid for reserved capacity.",
    redline:
      'Replace with: "If Client terminates for convenience, Client shall pay all work completed to date plus a 25% kill fee on remaining committed milestone value (minimum 14 days notice)."',
  },
  {
    id: "PERPETUAL_LICENSE",
    title: "Perpetual, Irrevocable, Sublicensable Content License",
    severity: "MEDIUM",
    penalty: 10,
    category: "Intellectual Property",
    pattern:
      /(?:perpetual,\s*irrevocable,\s*(?:worldwide,\s*)?(?:royalty-free|sublicensable)|irrevocable,\s*perpetual[^.\n]{0,60}license)/i,
    whyItHurts:
      "Gives the recipient permanent rights to commercialize or sublicense your uploaded assets even after cancellation.",
    redline:
      'Replace with: "License granted is limited to the Term of this Agreement and solely as necessary to perform the Services; all usage rights terminate upon cancellation or deletion."',
  },
  {
    id: "FORCED_ARBITRATION",
    title: "Mandatory Binding Arbitration & Class Waiver",
    severity: "MEDIUM",
    penalty: 8,
    category: "Dispute Resolution",
    pattern:
      /(?:binding\s+arbitration|waive\s+(?:any\s+)?right\s+to\s+(?:a\s+jury\s+trial|class\s+action))/i,
    whyItHurts:
      "Arbitration filing fees can exceed small invoice disputes ($2k–$10k), blocking cost-effective small-claims recovery.",
    redline:
      'Add carve-out: "Either party may bring claims under $25,000 in small-claims court or seek injunctive relief for IP/confidentiality breaches in a court of competent jurisdiction."',
  },
  {
    id: "UNCAPPED_SLA_PENALTY",
    title: "Liquidated Damages or Uncapped SLA Credits",
    severity: "MEDIUM",
    penalty: 8,
    category: "Service Level",
    pattern:
      /(?:liquidated\s+damages|service\s+credits?[^.\n]{0,70}(?:unlimited|100%|all\s+fees))/i,
    whyItHurts:
      "Minor third-party cloud outages can erase 100% of monthly revenue or trigger fixed penalty payouts.",
    redline:
      'Replace with: "Service credits are Customer\'s sole and exclusive remedy for uptime shortfalls and are capped at 10% of the monthly fee for the affected month."',
  },
  {
    id: "BROAD_AUDIT_RIGHTS",
    title: "Unrestricted On-Site Audit at Contractor Expense",
    severity: "MEDIUM",
    penalty: 8,
    category: "Operations",
    pattern:
      /(?:audit\s+(?:books|records|systems|premises)[^.\n]{0,80}(?:at\s+any\s+time|without\s+notice|contractor'?s\s+expense))/i,
    whyItHurts:
      "Allows disruptive unannounced inspections billed back to you regardless of compliance.",
    redline:
      'Replace with: "Audits may occur at most once per 12 months upon 15 business days written notice, during normal hours, at Client\'s sole expense, under strict NDA."',
  },
  {
    id: "NO_REFUND_LOCKIN",
    title: "Strict Non-Refundable Fees Even on Vendor Breach",
    severity: "LOW",
    penalty: 6,
    category: "Cash Flow",
    pattern:
      /(?:all\s+fees\s+(?:paid\s+)?are\s+non-?refundable[^.\n]{0,80}(?:under\s+any\s+circumstances|regardless\s+of\s+cause))/i,
    whyItHurts:
      "Prevents pro-rata refund even if the vendor shuts down or materially breaches the agreement.",
    redline:
      'Add exception: "...except for pre-paid unused fees upon termination for Provider\'s uncured material breach."',
  },
  {
    id: "BROAD_SUBPROCESSOR",
    title: "Unspecified Affiliate / Subprocessor Data Sharing",
    severity: "LOW",
    penalty: 6,
    category: "Data & AI Privacy",
    pattern:
      /(?:share\s+(?:customer\s+)?(?:data|information)\s+with\s+(?:any\s+)?(?:affiliates|third\s+parties|partners)[^.\n]{0,80}(?:without\s+consent|marketing|sole\s+discretion))/i,
    whyItHurts:
      "Lets vendors pass confidential workflows to undisclosed third-party contractors or ad partners.",
    redline:
      'Replace with: "Provider shall maintain a public subprocessor list, provide 15 days advance notice of material additions, and remain liable for subprocessor compliance."',
  },
];

const POSITIVE_RULES = [
  { id: "LIABILITY_CAP_PRESENT", label: "Liability cap present", pattern: /liability[^.\n]{0,80}(?:shall\s+not\s+exceed|capped\s+at)/i },
  { id: "BACKGROUND_IP_CARVEOUT", label: "Background IP carve-out present", pattern: /(?:pre-?existing|background)\s+(?:ip|intellectual\s+property)/i },
  { id: "AI_OPT_OUT_PRESENT", label: "AI training opt-out present", pattern: /(?:not\s+use|shall\s+not\s+use)[^.\n]{0,80}train[^.\n]{0,40}(?:ai|ml|models)/i },
  { id: "NET_15_30_TERMS", label: "Fast Net-15 / Net-30 payment terms", pattern: /net\s*(?:7|10|14|15|30)\b/i },
  { id: "MUTUAL_CONFIDENTIALITY", label: "Mutual confidentiality obligations", pattern: /mutual\s+non-?disclosure|each\s+party\s+agrees\s+to\s+protect/i },
];

function isPrivateOrBlockedIp(ip) {
  const clean = String(ip || "").toLowerCase().split("%")[0];
  if (net.isIPv4(clean)) {
    const parts = clean.split(".").map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(clean)) {
    if (clean === "::" || clean === "::1") return true;
    if (clean.startsWith("fc") || clean.startsWith("fd") || clean.startsWith("fe80")) return true;
    if (clean.startsWith("::ffff:")) return isPrivateOrBlockedIp(clean.slice(7));
    return false;
  }
  return true;
}

export async function assertSafePublicUrl(rawUrl, lookupFn = dns.lookup) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || "").trim());
  } catch {
    throw new Error("Invalid URL format");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http:// or https:// URLs are allowed");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Embedded credentials in URL are not allowed");
  }
  const host = parsed.hostname.toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("Local or internal hostnames are blocked");
  }
  if (net.isIP(host)) {
    if (isPrivateOrBlockedIp(host)) throw new Error("Private/reserved IP addresses are blocked");
    return parsed.toString();
  }
  const records = await lookupFn(host, { all: true });
  if (!records || records.length === 0) throw new Error(`DNS resolution returned no records for ${host}`);
  for (const rec of records) {
    if (isPrivateOrBlockedIp(rec.address)) {
      throw new Error("Resolved IP belongs to a private or reserved network");
    }
  }
  return parsed.toString();
}

function stripHtmlToText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(?:p|div|li|h[1-6]|tr|section|article|br)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function fetchPublicContractText(rawUrl, deps = {}) {
  const fetchFn = deps.fetch || fetch;
  const lookupFn = deps.lookup || dns.lookup;
  let current = await assertSafePublicUrl(rawUrl, lookupFn);

  for (let hop = 0; hop < 3; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let resp;
    try {
      resp = await fetchFn(current, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "ClauseRadar-x402/1.0 (+https://clauseradar.psyverse.fun)",
          Accept: "text/html, text/plain, text/markdown;q=0.9",
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get("location");
      if (!loc) throw new Error(`Redirect (${resp.status}) missing location header`);
      current = await assertSafePublicUrl(new URL(loc, current).toString(), lookupFn);
      continue;
    }

    if (!resp.ok) {
      throw new Error(`Target URL returned HTTP ${resp.status}`);
    }

    const ct = (resp.headers.get("content-type") || "").toLowerCase();
    const raw = (await resp.text()).slice(0, MAX_FETCH_BYTES);
    const extracted = ct.includes("html") || /<html|<body|<div/i.test(raw.slice(0, 500)) ? stripHtmlToText(raw) : raw;
    return { finalUrl: current, text: extracted };
  }
  throw new Error("Too many redirects");
}

function getSnippet(text, index, matchLen) {
  const start = Math.max(0, index - 45);
  const end = Math.min(text.length, index + matchLen + 85);
  const line = text.slice(0, index).split("\n").length;
  return {
    line,
    excerpt: text.slice(start, end).replace(/\s+/g, " ").trim(),
  };
}

export function analyzeContractText(rawText, { target = "inline-contract", deep = false } = {}) {
  const text = String(rawText || "").trim();
  if (text.length < 20) {
    throw new Error("Contract text is too short (minimum 20 characters)");
  }

  const findings = [];
  let penaltyTotal = 0;

  for (const rule of CLAUSE_RULES) {
    const m = rule.pattern.exec(text);
    if (m) {
      penaltyTotal += rule.penalty;
      const snip = getSnippet(text, m.index, m[0].length);
      findings.push({
        id: rule.id,
        title: rule.title,
        severity: rule.severity,
        category: rule.category,
        penalty: rule.penalty,
        line: snip.line,
        matchedPhrase: m[0].slice(0, 140),
        excerpt: snip.excerpt,
        whyItHurts: rule.whyItHurts,
        redlineClause: rule.redline,
      });
    }
  }

  const protections = [];
  for (const p of POSITIVE_RULES) {
    if (p.pattern.test(text)) protections.push({ id: p.id, label: p.label });
  }

  const score = Math.max(0, Math.min(100, 100 - penaltyTotal + Math.min(8, protections.length * 2)));
  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 55 ? "C" : score >= 35 ? "D" : "F";
  const riskLevel = score >= 85 ? "LOW" : score >= 65 ? "MODERATE" : score >= 40 ? "HIGH" : "CRITICAL";
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const criticalOrHigh = findings.filter((f) => f.severity === "CRITICAL" || f.severity === "HIGH");
  const negotiationEmail =
    findings.length === 0
      ? "No high-risk clauses triggered our 15-rule deterministic screen. Confirm commercial milestones and sign."
      : [
          "Subject: Quick redline notes before we sign",
          "",
          "Hi team,",
          "Excited to move forward. Before signing, we need to align on " +
            `${criticalOrHigh.length || findings.length} standard commercial protections:`,
          ...findings.slice(0, 5).map((f, idx) => `${idx + 1}. ${f.title}: ${f.redlineClause}`),
          "",
          "Happy to jump on a 10-minute call to finalize.",
        ].join("\n");

  const visibleFindings = deep
    ? findings
    : findings.map((f) => ({
        id: f.id,
        title: f.title,
        severity: f.severity,
        category: f.category,
        line: f.line,
        matchedPhrase: f.matchedPhrase,
        excerpt: f.excerpt,
        whyItHurts: f.whyItHurts,
        redlinePreview: f.redlineClause.slice(0, 110) + "...",
      }));

  return {
    target,
    mode: deep ? "redline_audit" : "free_scan",
    score,
    grade,
    riskLevel,
    wordCount,
    rulesChecked: CLAUSE_RULES.length,
    findingsCount: findings.length,
    criticalCount: findings.filter((f) => f.severity === "CRITICAL").length,
    highCount: findings.filter((f) => f.severity === "HIGH").length,
    protections,
    findings: visibleFindings,
    ...(deep ? { negotiationEmail, redlineCount: findings.length } : {}),
    disclaimer: "Deterministic pattern-based contract risk linter for informational triage, not formal legal advice.",
  };
}

export async function runContractAudit({ text, url, sample, deep = false } = {}, deps = {}) {
  let target = "inline-contract";
  let sourceText = text;

  if (sample && SAMPLE_CONTRACTS[sample]) {
    target = `sample:${sample}`;
    sourceText = SAMPLE_CONTRACTS[sample].text;
  } else if (url && !sourceText) {
    const fetched = await fetchPublicContractText(url, deps);
    target = fetched.finalUrl;
    sourceText = fetched.text;
  } else if (url && sourceText) {
    target = String(url).slice(0, 160);
  }

  return analyzeContractText(sourceText, { target, deep });
}
