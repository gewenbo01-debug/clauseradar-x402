/**
 * HTTP Router for ClauseRadar x402 (Vercel Serverless + Node HTTP).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runContractAudit } from "./analyzer.js";
import { CANONICAL_URL, CLAUSERADAR_GUIDES, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import { buildZipBuffer, getKitManifest, verifyKitToken, verifyOnChainStablecoinOrder } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("127.0.0.1") || String(host).startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS, HEAD",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Mcp-Session-Id",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function send(res, status, contentType, body, extraHeaders = {}, isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": contentType, ...extraHeaders }));
  res.end(isHead ? undefined : body);
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  send(res, status, "application/json; charset=utf-8", JSON.stringify(data, null, 2), extraHeaders, isHead);
}

function sendHtml(res, status, html, isHead = false) {
  send(res, status, "text/html; charset=utf-8", html, {}, isHead);
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8", isHead = false) {
  send(res, status, contentType, text, {}, isHead);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export async function routeRequest(req, res, deps = {}) {
  const rawMethod = (req.method || "GET").toUpperCase();
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;

  if (rawMethod === "OPTIONS") {
    return send(res, 204, "text/plain; charset=utf-8", "");
  }

  const baseUrl = getBaseUrl(req);
  const urlObj = new URL(req.url || "/", baseUrl);
  const pathname = urlObj.pathname;
  const query = Object.fromEntries(urlObj.searchParams.entries());

  if (pathname === "/icon.svg" && method === "GET") {
    return sendText(res, 200, fs.readFileSync(ICON_PATH, "utf8"), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    return send(res, 200, "image/png", fs.readFileSync(OG_IMAGE_PATH), {}, isHead);
  }

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, service: SERVICE_ID, version: SERVICE_VERSION }, {}, isHead);
  }

  if ((pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402") && method === "GET") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }

  if (pathname === "/.well-known/mcp.json" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }

  if (pathname === "/openapi.json" && method === "GET") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }

  if (pathname === "/llms.txt" && method === "GET") {
    return sendText(res, 200, buildLlmsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/robots.txt" && method === "GET") {
    return sendText(res, 200, buildRobotsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/sitemap.xml" && method === "GET") {
    return sendText(res, 200, buildSitemapXml(baseUrl), "application/xml; charset=utf-8", isHead);
  }

  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, getKitManifest(), {}, isHead);
  }

  if (pathname === "/api/scan" && (method === "GET" || rawMethod === "POST")) {
    let body = {};
    if (rawMethod === "POST") {
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: "invalid_json_body" });
      }
    }
    const text = body.text || query.text;
    const url = body.url || query.url;
    const sample = body.sample || query.sample || (!text && !url ? "saas-msa" : undefined);
    try {
      const report = await runContractAudit({ text, url, sample, deep: false }, deps);
      return sendJson(res, 200, report, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: "scan_failed", message: err?.message || "Failed to scan contract" }, {}, isHead);
    }
  }

  if (pathname === "/api/redline-audit" && (method === "GET" || rawMethod === "POST")) {
    const resourceUrl = `${baseUrl}/api/redline-audit`;
    const description = "Full 15-rule MSA, NDA & AI-Terms contract redline pack & negotiation email ($0.02 Base USDC)";
    const paymentPayload = extractPaymentHeader(req.headers);

    if (!paymentPayload) {
      const body402 = buildPaymentRequiredBody({
        amountAtomic: PRICING.redlineAuditAtomic,
        resourceUrl,
        description,
      });
      return sendJson(res, 402, body402, { "PAYMENT-REQUIRED": encodeBase64Json(body402) }, isHead);
    }

    let body = {};
    if (rawMethod === "POST") {
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: "invalid_json_body" });
      }
    }
    const text = body.text || query.text;
    const url = body.url || query.url;
    const sample = body.sample || query.sample || (!text && !url ? "saas-msa" : undefined);

    let preReport;
    try {
      preReport = await runContractAudit({ text, url, sample, deep: true }, deps);
    } catch (err) {
      return sendJson(res, 400, { error: "invalid_contract_input", message: err?.message || "Invalid input" });
    }

    const settlement = await verifyAndSettleX402({
      paymentPayload,
      amountAtomic: PRICING.redlineAuditAtomic,
      resourceUrl,
      description,
    });
    if (!settlement.ok) {
      const body402 = buildPaymentRequiredBody({
        amountAtomic: PRICING.redlineAuditAtomic,
        resourceUrl,
        description,
      });
      return sendJson(
        res,
        402,
        { ...body402, error: "Payment Verification Failed", detail: settlement },
        { "PAYMENT-REQUIRED": encodeBase64Json(body402) }
      );
    }

    const settleHdr = encodeBase64Json(settlement);
    return sendJson(
      res,
      200,
      { ...preReport, payment: settlement },
      { "PAYMENT-RESPONSE": settleHdr, "X-PAYMENT-RESPONSE": settleHdr }
    );
  }

  if (pathname === "/api/verify-tx" && rawMethod === "POST") {
    let body = {};
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { error: "invalid_json_body" });
    }
    try {
      const result = await verifyOnChainStablecoinOrder(
        { chain: body.chain, txHash: body.txHash, minUsd: PRICING.kitUsd },
        deps
      );
      if (!result.ok) return sendJson(res, 402, result);
      return sendJson(res, 200, {
        ...result,
        downloadUrl: `${baseUrl}/api/download-kit?token=${encodeURIComponent(result.token)}`,
      });
    } catch (err) {
      return sendJson(res, 502, { ok: false, error: err?.message || "rpc_error" });
    }
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const check = verifyKitToken(query.token);
    if (!check.valid) {
      return sendJson(res, 403, { error: "invalid_or_missing_token", reason: check.reason }, {}, isHead);
    }
    const zip = buildZipBuffer();
    return send(
      res,
      200,
      "application/zip",
      zip,
      { "Content-Disposition": 'attachment; filename="clauseradar-contract-vault-v1.0.zip"' },
      isHead
    );
  }

  if (pathname === "/mcp" && rawMethod === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    const mcpRes = await handleMcpRequest({ body, headers: req.headers, baseUrl }, deps);
    return sendJson(res, mcpRes.status, mcpRes.body, mcpRes.extraHeaders || {});
  }

  if (pathname === "/badge.svg" && method === "GET") {
    const sample = query.sample || (!query.url ? "saas-msa" : undefined);
    try {
      const report = await runContractAudit({ url: query.url, sample, deep: false }, deps);
      return sendText(res, 200, renderBadgeSvg(report), "image/svg+xml; charset=utf-8", isHead);
    } catch {
      return sendText(res, 200, renderBadgeSvg({ grade: "?", score: "--" }), "image/svg+xml; charset=utf-8", isHead);
    }
  }

  if (pathname === "/report" && method === "GET") {
    const sample = query.sample || (!query.url ? "saas-msa" : undefined);
    try {
      const report = await runContractAudit({ url: query.url, sample, deep: false }, deps);
      return sendHtml(res, 200, renderReportPage(report, baseUrl), isHead);
    } catch (err) {
      return sendHtml(
        res,
        400,
        renderReportPage({ target: query.url || "contract", error: err?.message || "Invalid input", findings: [] }, baseUrl),
        isHead
      );
    }
  }

  if (pathname.startsWith("/guides/") && method === "GET") {
    const slug = pathname.replace("/guides/", "").replace(/\/+$/, "");
    const guide = CLAUSERADAR_GUIDES.find((g) => g.slug === slug);
    if (!guide) return sendJson(res, 404, { error: "Guide not found" }, {}, isHead);
    return sendHtml(res, 200, renderGuidePage(guide, baseUrl), isHead);
  }

  if (pathname === "/" && method === "GET") {
    return sendHtml(res, 200, renderHomePage(baseUrl), isHead);
  }

  return sendJson(res, 404, { error: "not_found", path: pathname }, {}, isHead);
}
