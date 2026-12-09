/**
 * Machine-readable discovery documents for ClauseRadar x402.
 */

import { CLAUSERADAR_GUIDES, PAY_TO_ADDRESS, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";

export function buildX402Discovery(baseUrl) {
  return {
    version: 2,
    service: SERVICE_ID,
    name: SERVICE_NAME,
    network: "eip155:8453",
    payTo: PAY_TO_ADDRESS,
    resources: [`${baseUrl}/api/redline-audit`],
    endpoints: [
      {
        path: "/api/redline-audit",
        method: "GET",
        priceUsd: "0.02",
        amountAtomic: PRICING.redlineAuditAtomic,
        description:
          "Deep 15-rule MSA, NDA & AI-Terms contract red-flag audit with full copy-paste redline counter-clauses & negotiation email draft ($0.02 Base USDC).",
      },
    ],
    freeEndpoints: ["/api/health", "/api/scan", "/api/kit-manifest", "/mcp"],
  };
}

export function buildOpenApiSpec(baseUrl) {
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Deterministic 15-rule Contract, MSA, NDA & AI-Terms Red-Flag Analyzer with copy-paste counter-clauses and negotiation email generator.",
      "x-guidance":
        "Use FREE GET /api/scan?sample=saas-msa or POST /api/scan { text | url } for instant contract risk scoring. Use PAID GET /api/redline-audit?sample=saas-msa ($0.02 Base USDC via x402) for complete redline replacement clauses and negotiation email.",
      contact: {
        name: "GeWenbo (gewenbo.eth)",
        url: "https://psyverse.fun/payment",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { operationId: "healthCheck", summary: "Service health", security: [], responses: { 200: { description: "OK" } } },
      },
      "/api/scan": {
        get: {
          operationId: "scanContractFree",
          summary: "Free 15-rule contract, MSA, NDA or Terms URL red-flag scan",
          security: [],
          parameters: [
            { name: "sample", in: "query", required: false, schema: { type: "string" } },
            { name: "url", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: { 200: { description: "Contract risk scorecard" } },
        },
      },
      "/api/redline-audit": {
        get: {
          operationId: "redlineContractPaid",
          summary: "Full 15-rule redline counter-clause pack & negotiation email ($0.02 Base USDC via x402)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.02", currency: "USD" },
          },
          parameters: [
            { name: "sample", in: "query", required: false, schema: { type: "string" } },
            { name: "url", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Full contract redline audit" },
            402: { description: "x402 Payment Required" },
          },
        },
      },
      "/api/verify-tx": {
        post: {
          operationId: "verifyVaultOrder",
          summary: "Verify 5-chain USDC/USDT txHash ($29+) and issue ZIP download token",
          security: [],
          responses: { 200: { description: "Contract Vault token issued" } },
        },
      },
    },
  };
}

export function buildMcpDiscovery(baseUrl) {
  return {
    mcpVersion: "2024-11-05",
    name: SERVICE_NAME,
    serverId: SERVICE_ID,
    version: SERVICE_VERSION,
    transport: "streamable-http",
    endpoint: `${baseUrl}/mcp`,
    openapi: `${baseUrl}/openapi.json`,
    x402: `${baseUrl}/.well-known/x402.json`,
    tools: ["scan_contract_free", "check_clause_library", "redline_contract_paid"],
  };
}

export function buildLlmsTxt(baseUrl) {
  return [
    `# ${SERVICE_NAME}`,
    "",
    "> Catch uncapped liability, background IP theft, Net-90 stalls, and AI model training clauses in any MSA, NDA, or SaaS ToS in 50ms.",
    "",
    "## Free Endpoints",
    `- Web Analyzer UI: ${baseUrl}/`,
    `- Shareable Contract Report: ${baseUrl}/report?sample=saas-msa`,
    `- Embeddable Risk Badge (SVG): ${baseUrl}/badge.svg?sample=saas-msa`,
    `- Live Scan API: ${baseUrl}/api/scan?sample=saas-msa`,
    `- Remote MCP (Streamable HTTP): ${baseUrl}/mcp`,
    `- MCP Discovery: ${baseUrl}/.well-known/mcp.json`,
    `- OpenAPI Spec: ${baseUrl}/openapi.json`,
    "",
    "## Paid Endpoints (x402 Base USDC)",
    `- Deep Redline Audit & Email Pack ($0.02 USDC): ${baseUrl}/api/redline-audit?sample=saas-msa`,
    "",
    "## ClauseRadar Contract Vault ($29 USDC/USDT on 5 chains or PayPal)",
    `- Bundle Manifest: ${baseUrl}/api/kit-manifest`,
    `- On-Chain Verify: POST ${baseUrl}/api/verify-tx`,
    `- Sovereign Payment Portal: https://psyverse.fun/payment`,
    "",
    "## Contract & Redline Guides",
    ...CLAUSERADAR_GUIDES.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`),
    "",
  ].join("\n");
}

export function buildSitemapXml(baseUrl) {
  const urls = [`${baseUrl}/`, `${baseUrl}/report`, ...CLAUSERADAR_GUIDES.map((g) => `${baseUrl}/guides/${g.slug}`)];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u}</loc><changefreq>weekly</changefreq></url>`),
    "</urlset>",
  ].join("\n");
}

export function buildRobotsTxt(baseUrl) {
  return [
    "User-agent: *",
    "Allow: /",
    "User-agent: GPTBot",
    "Allow: /",
    "User-agent: ClaudeBot",
    "Allow: /",
    "User-agent: PerplexityBot",
    "Allow: /",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    "",
  ].join("\n");
}
