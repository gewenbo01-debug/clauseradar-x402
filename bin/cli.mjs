#!/usr/bin/env node
/**
 * ClauseRadar x402 CLI & Local stdio MCP Server.
 * Usage:
 *   npx -y github:gewenbo01-debug/clauseradar-x402 --stdio
 *   npx -y github:gewenbo01-debug/clauseradar-x402 --sample saas-msa
 *   npx -y github:gewenbo01-debug/clauseradar-x402 --scan path/to/contract.txt [--fail-on high]
 *   npx -y github:gewenbo01-debug/clauseradar-x402 --scan https://example.com/terms
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { runContractAudit } from "../src/analyzer.js";
import { CANONICAL_URL } from "../src/config.js";
import { handleMcpRequest } from "../src/mcp.js";

const args = process.argv.slice(2);

function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : null;
}

async function runStdio() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleMcpRequest({ body: req, headers: {}, baseUrl: CANONICAL_URL });
      if (req.id !== undefined && req.id !== null) {
        process.stdout.write(JSON.stringify(res.body) + "\n");
      }
    } catch (err) {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err?.message || "Parse error" } }) + "\n"
      );
    }
  }
}

async function main() {
  if (args.includes("--stdio")) return runStdio();

  const sample = getArg("--sample");
  const scanTarget = getArg("--scan");

  if (sample) {
    const r = await runContractAudit({ sample, deep: true });
    console.log(JSON.stringify(r, null, 2));
    return;
  }

  if (scanTarget) {
    const isUrl = /^https?:\/\//i.test(scanTarget);
    let report;
    if (isUrl) {
      report = await runContractAudit({ url: scanTarget, deep: true });
    } else {
      const fp = path.resolve(process.cwd(), scanTarget);
      if (!fs.existsSync(fp)) {
        console.error(`File not found: ${fp}`);
        process.exit(2);
      }
      report = await runContractAudit({ text: fs.readFileSync(fp, "utf8"), url: path.basename(fp), deep: true });
    }
    console.log(JSON.stringify(report, null, 2));
    const failOn = (getArg("--fail-on") || "").toLowerCase();
    if (failOn && Array.isArray(report.findings)) {
      const hasFail = report.findings.some((f) => {
        const s = String(f.severity || "").toLowerCase();
        if (failOn === "critical") return s === "critical";
        if (failOn === "high") return s === "critical" || s === "high";
        return s === "critical" || s === "high" || s === "medium";
      });
      if (hasFail) process.exit(1);
    }
    return;
  }

  console.log(
    `ClauseRadar x402 CLI\n  --stdio                     Run local stdio MCP server\n  --sample saas-msa           Audit built-in risky MSA sample\n  --scan <file-or-https-url>  Audit local contract text or public Terms URL`
  );
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
