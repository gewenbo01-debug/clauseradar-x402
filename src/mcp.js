/**
 * Streamable HTTP & stdio MCP Server for ClauseRadar x402.
 */

import { runContractAudit } from "./analyzer.js";
import { PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { getKitManifest } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "scan_contract_free",
    description:
      "Audit contract text, MSA, NDA, or public SaaS Terms URL against 15 deterministic legal/financial risk traps (uncapped liability, IP contamination, AI training rights, Net-90 stalls, missing kill fees).",
    annotations: {
      title: "Free Contract & Terms Risk Scan",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        text: { type: "string", description: "Raw contract, MSA, NDA, or ToS text to lint" },
        url: { type: "string", format: "uri", description: "Public https:// Terms/Privacy/MSA URL to fetch and scan" },
        sample: { type: "string", enum: ["saas-msa", "clean-mutual-nda"], description: "Optional built-in sample" },
      },
    },
  },
  {
    name: "check_clause_library",
    description:
      "Inspect the ClauseRadar Founder & Agency Contract Vault file manifest and coverage summary ($29 ZIP kit with MSA, Mutual NDA, AI Opt-Out Rider & CLI).",
    annotations: {
      title: "List Contract Vault Templates",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "redline_contract_paid",
    description:
      "Full 15-rule contract redline audit ($0.02 Base USDC via x402): returns every flagged trap, exact clause excerpt, copy-paste counter-clause replacement text, and negotiation email draft.",
    annotations: {
      title: "Deep Redline & Counter-Clause Pack (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        text: { type: "string", description: "Raw contract, MSA, NDA, or ToS text" },
        url: { type: "string", format: "uri", description: "Public https:// Terms/MSA URL" },
        sample: { type: "string", enum: ["saas-msa", "clean-mutual-nda"], description: "Built-in contract sample" },
      },
    },
  },
];

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message, data = undefined) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id ?? null, error };
}

export async function handleMcpRequest({ body, headers = {}, baseUrl }, deps = {}) {
  if (!body || typeof body !== "object") {
    return { status: 400, body: jsonRpcError(null, -32600, "Invalid JSON-RPC request") };
  }

  const { id, method, params = {} } = body;

  if (method === "initialize") {
    return {
      status: 200,
      body: jsonRpcResult(id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      }),
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { status: 200, body: jsonRpcResult(id, {}) };
  }

  if (method === "tools/list") {
    return { status: 200, body: jsonRpcResult(id, { tools: TOOL_LIST }) };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    try {
      if (toolName === "scan_contract_free") {
        const result = await runContractAudit({ text: args.text, url: args.url, sample: args.sample || "saas-msa", deep: false }, deps);
        return {
          status: 200,
          body: jsonRpcResult(id, {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
            structuredContent: result,
          }),
        };
      }

      if (toolName === "check_clause_library") {
        const manifest = getKitManifest();
        return {
          status: 200,
          body: jsonRpcResult(id, {
            content: [{ type: "text", text: JSON.stringify(manifest, null, 2) }],
            structuredContent: manifest,
          }),
        };
      }

      if (toolName === "redline_contract_paid") {
        const paymentPayload = extractPaymentHeader(headers, params?._meta);
        const resourceUrl = `${baseUrl}/api/redline-audit`;
        const description = "Full 15-rule contract redline counter-clause pack & negotiation email ($0.02 Base USDC)";
        if (!paymentPayload) {
          const reqBody = buildPaymentRequiredBody({
            amountAtomic: PRICING.redlineAuditAtomic,
            resourceUrl,
            description,
          });
          return {
            status: 200,
            body: jsonRpcError(id, 402, "Payment Required ($0.02 Base USDC via x402)", reqBody),
            extraHeaders: { "PAYMENT-REQUIRED": encodeBase64Json(reqBody) },
          };
        }

        const settlement = await verifyAndSettleX402({
          paymentPayload,
          amountAtomic: PRICING.redlineAuditAtomic,
          resourceUrl,
          description,
        });
        if (!settlement.ok) {
          const reqBody = buildPaymentRequiredBody({
            amountAtomic: PRICING.redlineAuditAtomic,
            resourceUrl,
            description,
          });
          return {
            status: 200,
            body: jsonRpcError(id, 402, "Payment Verification Failed", { ...reqBody, detail: settlement }),
            extraHeaders: { "PAYMENT-REQUIRED": encodeBase64Json(reqBody) },
          };
        }

        const result = await runContractAudit({ text: args.text, url: args.url, sample: args.sample || "saas-msa", deep: true }, deps);
        const settleHdr = encodeBase64Json(settlement);
        return {
          status: 200,
          body: jsonRpcResult(id, {
            content: [{ type: "text", text: JSON.stringify({ ...result, payment: settlement }, null, 2) }],
            structuredContent: { ...result, payment: settlement },
          }),
          extraHeaders: { "PAYMENT-RESPONSE": settleHdr, "X-PAYMENT-RESPONSE": settleHdr },
        };
      }

      return { status: 200, body: jsonRpcError(id, -32601, `Unknown tool: ${toolName}`) };
    } catch (err) {
      return { status: 200, body: jsonRpcError(id, -32000, err?.message || "Tool execution failed") };
    }
  }

  return { status: 200, body: jsonRpcError(id, -32601, `Method not found: ${method}`) };
}
