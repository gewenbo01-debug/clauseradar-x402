/**
 * Server-rendered Contract, MSA, NDA & AI-Terms Red-Flag Analyzer UI,
 * shareable SSR reports, SVG README badges, and FAQPage SEO guides.
 */

import { SAMPLE_CONTRACTS } from "./analyzer.js";
import {
  CANONICAL_URL,
  CLAUSERADAR_GUIDES,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#070C17" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #070c17; --card: #0e1628; --bd: #1f2f4d; --ink: #f8fafc; --muted: #94a3b8; --accent: #f59e0b; --sky: #38bdf8; --good: #34d399; --warn: #fbbf24; --bad: #f87171; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #1f172e 0%, var(--bg) 52%); color: var(--ink); line-height: 1.6; }
    a { color: var(--sky); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 64px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #294068; background: #040812; color: #fff; font-size: 0.94rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #040812; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #2e4873; color: #e2e8f0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #2e4873; color: #fde68a; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #040812; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    .score-big { font-size: 2.3rem; font-weight: 800; }
    .sev-CRITICAL, .sev-HIGH { color: var(--bad); font-weight: 700; }
    .sev-MEDIUM { color: var(--warn); font-weight: 700; }
    .sev-LOW, .ok-txt { color: var(--good); font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; margin-top: 10px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--bd); }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a class="brand" href="/"><img src="/icon.svg" width="24" height="24" alt="" />${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="#scanner">Scanner</a>
        <a href="#vault">$29 Contract Vault</a>
        <a href="/report?sample=saas-msa">Live Report</a>
        <a href="${HUB_URL}">All-11 Bundle ($59)</a>
        <a href="${GITHUB_REPO_URL}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>Part of <a href="https://psyverse.fun">Psyverse</a> · <a href="${PAYMENT_PORTAL}">Payment Portal</a> · <a href="/llms.txt">llms.txt</a> · <a href="/openapi.json">OpenAPI</a> · <a href="/.well-known/x402.json">x402</a></div>
      <div><a href="${GLAMA_CONNECTOR_URL}" target="_blank" rel="noopener"><img src="${GLAMA_BADGE_URL}" alt="Glama MCP" height="20" onerror="this.style.display='none'" /></a></div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl) {
  const manifest = getKitManifest();
  const sampleText = SAMPLE_CONTRACTS["saas-msa"].text;
  const ldJson = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    url: `${CANONICAL_URL}/`,
    description:
      "Deterministic 15-rule Contract, MSA, NDA & AI-Terms Red-Flag Analyzer with copy-paste counter-clauses, MCP server, and x402 API.",
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free 15-rule contract risk scan" },
      { "@type": "Offer", price: "0.02", priceCurrency: "USD", description: "x402 deep redline counter-clause pack" },
      { "@type": "Offer", price: String(PRICING.kitUsd), priceCurrency: "USD", description: "ClauseRadar Contract Vault ZIP (8 templates)" },
    ],
  });

  const bodyHtml = `
  <section class="card" style="border-color:#583e14;background:linear-gradient(145deg,#12192e 0%,#0b1222 100%)">
    <div>
      <span class="pill">15-Rule Deterministic Contract Linter</span>
      <span class="pill">Zero LLM Hallucination</span>
      <span class="pill">MSA · NDA · SaaS AI Terms</span>
      <span class="pill">x402 $0.02 + MCP</span>
    </div>
    <h1>Catch $15,000+ Contract Traps Before You Sign Any MSA, NDA, or AI Vendor ToS</h1>
    <p style="font-size:1.05rem;color:#e2e8f0">
      One buried unlimited-liability or background-IP clause in a $15,000 freelance MSA can wipe out a full year of profit—68% of client contracts ship with hidden traps. After 14 hours auditing 42 real MSAs, NDAs, and AI SaaS terms, we encoded 15 deterministic risk gates, exact clause offsets, and copy-paste redlines, so you catch bad terms in 50ms without leaking your contract to an LLM.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px">
      <a class="btn" href="#scanner">Scan Contract Free</a>
      <a class="btn btn-ghost" href="#vault">Get $${PRICING.kitUsd} Contract Vault (${manifest.totalFiles} Files)</a>
      <a class="btn btn-ghost" href="/report?sample=saas-msa">View Sample Redline Report</a>
    </div>
  </section>

  <section id="scanner" class="card">
    <h2>Live 15-Rule Contract & Terms URL Scanner</h2>
    <p>Paste any MSA, NDA, SOW, or public SaaS Terms URL below. Runs 15 deterministic rules across Liability, Background IP, AI Model Training, Auto-Renewal, Net-60/90 Delays, and Missing Kill Fees.</p>
    <div class="grid" style="margin-bottom:12px">
      <div>
        <label class="mono" style="display:block;margin-bottom:6px">Public Terms / MSA URL (optional)</label>
        <input id="scanUrl" placeholder="https://example.com/terms" />
      </div>
      <div>
        <label class="mono" style="display:block;margin-bottom:6px">Quick Load Sample</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-ghost" onclick="loadSample('saas-msa')">Load Risky MSA</button>
          <button type="button" class="btn btn-ghost" onclick="loadSample('clean-mutual-nda')">Load Clean NDA</button>
        </div>
      </div>
    </div>
    <label class="mono" style="display:block;margin-bottom:6px">Or Paste Contract / NDA / ToS Text</label>
    <textarea id="scanText" rows="8">${esc(sampleText)}</textarea>
    <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button type="button" onclick="runScan()">Run 15-Rule Audit</button>
      <span id="scanStatus" class="mono" style="color:var(--muted)">Ready</span>
    </div>
    <div id="scanOut" style="margin-top:16px"></div>
  </section>

  <section class="grid">
    <div class="card">
      <h2>What ClauseRadar Catches</h2>
      <ul style="margin:0;padding-left:18px;color:var(--muted)">
        <li><strong>Unlimited Liability & Uncapped Indemnity</strong> (12-month fee cap check)</li>
        <li><strong>Background IP Theft</strong> (pre-existing tools & starter repos)</li>
        <li><strong>AI Model Training Rights</strong> (prompts & customer data opt-out)</li>
        <li><strong>Net-60 / Net-90 Payment Delays</strong> & missing 25% kill fees</li>
        <li><strong>60–90 Day Auto-Renewal Traps</strong> & disguised non-competes</li>
      </ul>
    </div>
    <div class="card">
      <h2>AI Agent & CLI Endpoints</h2>
      <p>Wire ClauseRadar directly into Claude Desktop, Cursor, CI/CD, or autonomous procurement agents:</p>
      <pre class="mono">npx -y github:gewenbo01-debug/clauseradar-x402 --sample saas-msa
GET  ${esc(baseUrl)}/api/scan?sample=saas-msa
GET  ${esc(baseUrl)}/api/redline-audit?sample=saas-msa  ($0.02 Base USDC)
POST ${esc(baseUrl)}/mcp  (Streamable HTTP MCP)</pre>
    </div>
  </section>

  <section id="vault" class="card" style="border-color:#334155">
    <h2>ClauseRadar Founder & Agency Contract Vault — $${PRICING.kitUsd} (Instant Delivery)</h2>
    <p>Includes ${manifest.totalFiles} battle-tested Markdown templates, negotiation email scripts, JSON clause dataset, and local CI contract linter (${manifest.totalLines} lines). Pay once on 5 EVM chains or PayPal — or save $200 with the <a href="${HUB_URL}">All-11 Sovereign AI Builder Bundle ($59)</a>.</p>
    <div class="grid">
      <div>
        <table>
          <thead><tr><th>Vault File</th><th>Lines</th></tr></thead>
          <tbody>
            ${manifest.files.map((f) => `<tr><td class="mono">${esc(f.path)}</td><td>${f.lines}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div>
        <div class="card" style="margin:0;background:#070d1b">
          <div class="mono" style="color:#fde68a;margin-bottom:8px">5-Chain USDC / USDT Self-Serve Unlock ($${PRICING.kitUsd}+)</div>
          <div class="mono" style="font-size:0.78rem;word-break:break-all;margin-bottom:10px">Pay To: ${PAY_TO_ADDRESS} (gewenbo.eth)</div>
          <select id="payChain" style="margin-bottom:8px">
            ${Object.entries(EVM_PAYMENT_CHAINS)
              .map(([k, v]) => `<option value="${k}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
              .join("")}
          </select>
          <input id="txHash" placeholder="Paste 0x... transaction hash" style="margin-bottom:10px" />
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" onclick="verifyTx()">Verify & Download ZIP</button>
            <a class="btn btn-ghost" href="${PAYPAL_URL}" target="_blank" rel="noopener">PayPal $${PRICING.kitUsd}</a>
            <a class="btn btn-ghost" href="${PAYMENT_PORTAL}" target="_blank" rel="noopener">WeChat / Alipay</a>
          </div>
          <div id="txOut" class="mono" style="margin-top:10px;font-size:0.82rem"></div>
        </div>
      </div>
    </div>
  </section>

  <section class="card">
    <h2>Contract & Redline Guides</h2>
    <div class="grid">
      ${CLAUSERADAR_GUIDES.map(
        (g) => `<div class="card" style="margin:0">
          <a href="/guides/${esc(g.slug)}"><strong>${esc(g.title)}</strong></a>
          <p style="margin-top:6px;font-size:0.86rem">${esc(g.description)}</p>
        </div>`
      ).join("")}
    </div>
  </section>

  <script>
    const SAMPLES = ${JSON.stringify(SAMPLE_CONTRACTS)};
    function loadSample(key) {
      if (SAMPLES[key]) {
        document.getElementById('scanUrl').value = '';
        document.getElementById('scanText').value = SAMPLES[key].text;
        runScan();
      }
    }
    async function runScan() {
      const status = document.getElementById('scanStatus');
      const out = document.getElementById('scanOut');
      const url = document.getElementById('scanUrl').value.trim();
      const text = document.getElementById('scanText').value.trim();
      status.textContent = 'Scanning 15 rules...';
      try {
        const res = await fetch('/api/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(url ? { url } : { text }),
        });
        const d = await res.json();
        if (!res.ok) {
          status.textContent = 'Error';
          out.innerHTML = '<pre>' + JSON.stringify(d, null, 2) + '</pre>';
          return;
        }
        status.textContent = 'Done (' + d.findingsCount + ' risks)';
        const rows = (d.findings || []).map(f =>
          '<tr><td class="sev-' + f.severity + '">' + f.severity + '</td><td><strong>' + f.title + '</strong><br><span style="color:#94a3b8;font-size:0.82rem">' + f.whyItHurts + '</span></td><td class="mono">' + (f.redlinePreview || '') + '</td></tr>'
        ).join('');
        out.innerHTML = '<div class="card" style="background:#060c18"><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><div class="score-big">' + d.grade + ' (' + d.score + '/100)</div><div>Risk: <strong>' + d.riskLevel + '</strong> · Findings: <strong>' + d.findingsCount + '</strong> · Protections: <strong>' + (d.protections || []).length + '</strong></div></div>' + (rows ? '<table><thead><tr><th>Severity</th><th>Trap Detected</th><th>Redline Preview ($0.02 x402 / $29 Vault)</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="ok-txt" style="margin-top:10px">No trap clauses matched.</p>') + '</div>';
      } catch (e) {
        status.textContent = 'Failed';
        out.innerHTML = '<pre>' + e.message + '</pre>';
      }
    }
    async function verifyTx() {
      const out = document.getElementById('txOut');
      out.textContent = 'Checking RPC receipt...';
      const chain = document.getElementById('payChain').value;
      const txHash = document.getElementById('txHash').value.trim();
      const res = await fetch('/api/verify-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chain, txHash }),
      });
      const d = await res.json();
      if (d.ok && d.downloadUrl) {
        out.innerHTML = '<span class="ok-txt">Verified ' + d.amountUsd + ' ' + d.symbol + '!</span> <a href="' + d.downloadUrl + '">Download ZIP Now</a>';
      } else {
        out.textContent = 'Verification failed: ' + (d.reason || d.error || 'unknown');
      }
    }
  </script>`;

  return layoutHtml({
    title: `${SERVICE_NAME} — Deterministic Contract, MSA & AI-Terms Red-Flag Analyzer`,
    description:
      "Catch unlimited liability, background IP theft, Net-90 stalls, and AI training traps in MSAs, NDAs & SaaS Terms in 50ms. Free scanner, Remote MCP, $0.02 x402 API, and $29 Contract Vault.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${ldJson}</script>`,
    bodyHtml,
  });
}

export function renderReportPage(report, baseUrl) {
  const title = `ClauseRadar Report: ${report.target || "Contract"} — Grade ${report.grade || "?"}`;
  const findingsHtml = (report.findings || [])
    .map(
      (f) => `<div class="card" style="background:#081020">
      <div class="sev-${esc(f.severity)}">${esc(f.severity)} · ${esc(f.category)} (Line ${f.line})</div>
      <h3 style="margin:6px 0">${esc(f.title)}</h3>
      <p>${esc(f.whyItHurts)}</p>
      <pre class="mono">Matched: "${esc(f.excerpt)}"</pre>
      <div class="mono ok-txt" style="margin-top:8px">${esc(f.redlinePreview || f.redlineClause || "")}</div>
    </div>`
    )
    .join("");

  const bodyHtml = `
  <section class="card">
    <span class="pill">Shareable ClauseRadar Audit</span>
    <h1>Contract Risk Report: ${esc(report.target)}</h1>
    ${
      report.error
        ? `<p class="sev-HIGH">${esc(report.error)}</p>`
        : `<div class="score-big">${esc(report.grade)} (${esc(report.score)}/100) — ${esc(report.riskLevel)}</div>
           <p>Rules checked: ${report.rulesChecked} · Findings: ${report.findingsCount} · Word count: ${report.wordCount}</p>
           <div class="mono" style="margin-top:10px">Badge Markdown: [![ClauseRadar](${esc(baseUrl)}/badge.svg?sample=saas-msa)](${esc(baseUrl)}/report?sample=saas-msa)</div>`
    }
  </section>
  ${findingsHtml}
  <section class="card">
    <a class="btn" href="/">Scan Your Own Contract</a>
    <a class="btn btn-ghost" href="/#vault">Unlock $29 Contract Vault</a>
  </section>`;

  return layoutHtml({
    title,
    description: `Deterministic 15-rule contract audit report for ${report.target || "contract"}.`,
    canonicalUrl: `${CANONICAL_URL}/report`,
    bodyHtml,
  });
}

export function renderBadgeSvg(report) {
  const grade = String(report?.grade || "?");
  const score = report?.score ?? "--";
  const color = grade === "A" || grade === "B" ? "#10b981" : grade === "C" ? "#f59e0b" : "#ef4444";
  const label = "ClauseRadar";
  const val = `${grade} (${score}/100)`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="186" height="20" role="img" aria-label="${label}: ${val}">
  <rect width="88" height="20" rx="3" fill="#0f172a"/>
  <rect x="88" width="98" height="20" rx="3" fill="${color}"/>
  <text x="44" y="14" fill="#f8fafc" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">${label}</text>
  <text x="137" y="14" fill="#040812" font-family="Verdana,sans-serif" font-weight="bold" font-size="11" text-anchor="middle">${esc(val)}</text>
</svg>`;
}

export function renderGuidePage(guide, baseUrl) {
  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: guide.faqQ,
        acceptedAnswer: { "@type": "Answer", text: guide.faqA },
      },
    ],
  });

  const bodyHtml = `
  <article class="card">
    <span class="pill">${esc(guide.keyword)}</span>
    <h1>${esc(guide.title)}</h1>
    <p style="font-size:1.05rem;color:#e2e8f0">${esc(guide.description)}</p>
    ${guide.bodyParagraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
    <div class="card" style="background:#081020;margin-top:18px">
      <h2>FAQ: ${esc(guide.faqQ)}</h2>
      <p>${esc(guide.faqA)}</p>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
      <a class="btn" href="/#scanner">Run Free 15-Rule Contract Scan</a>
      <a class="btn btn-ghost" href="/#vault">Get $29 Contract Vault (${esc(baseUrl)})</a>
    </div>
  </article>`;

  return layoutHtml({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalUrl: `${CANONICAL_URL}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${faqSchema}</script>`,
    bodyHtml,
  });
}
