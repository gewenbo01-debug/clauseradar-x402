import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeContractText, assertSafePublicUrl, SAMPLE_CONTRACTS } from "../src/analyzer.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, issueKitToken, verifyKitToken, verifyOnChainStablecoinOrder } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

async function startTestServer(deps = {}) {
  const server = http.createServer((req, res) => {
    routeRequest(req, res, deps).catch((err) => {
      res.writeHead(500);
      res.end(err.message);
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

async function runTests() {
  // 1. Analyzer deterministic trap detection
  const risky = analyzeContractText(SAMPLE_CONTRACTS["saas-msa"].text, { target: "sample:saas-msa", deep: true });
  assert.equal(risky.grade, "F");
  assert.equal(risky.riskLevel, "CRITICAL");
  assert.ok(risky.findingsCount >= 7, `Expected >= 7 findings, got ${risky.findingsCount}`);
  assert.ok(risky.negotiationEmail.includes("Subject:"));
  assert.ok(risky.findings.some((f) => f.id === "UNCAPPED_LIABILITY"));
  assert.ok(risky.findings.some((f) => f.id === "AI_DATA_TRAINING"));
  assert.ok(risky.findings.some((f) => f.id === "IP_CONTAMINATION"));

  const clean = analyzeContractText(SAMPLE_CONTRACTS["clean-mutual-nda"].text, { target: "sample:clean-mutual-nda", deep: false });
  assert.equal(clean.grade, "A");
  assert.equal(clean.findingsCount, 0);
  assert.ok(clean.protections.length >= 4);

  // 2. SSRF guard blocks private/loopback/metadata IPs
  await assert.rejects(() => assertSafePublicUrl("http://127.0.0.1/terms"), /Private|Local/i);
  await assert.rejects(() => assertSafePublicUrl("http://169.254.169.254/latest/meta-data/"), /Private/i);
  await assert.rejects(() => assertSafePublicUrl("http://localhost:3000/secret"), /Local/i);
  const safeUrl = await assertSafePublicUrl("https://example.com/terms", async () => [{ address: "93.184.216.34", family: 4 }]);
  assert.equal(safeUrl, "https://example.com/terms");

  // 3. Pure-Node ZIP & HMAC license token
  const zip = buildZipBuffer();
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.ok(zip.length > 2000);
  const token = issueKitToken({ payer: "0xabc", chain: "base", txHash: "0x" + "1".repeat(64), amountUsd: 29 });
  const verified = verifyKitToken(token);
  assert.equal(verified.valid, true);
  assert.equal(verified.payload.amountUsd, 29);

  // 4. 5-chain on-chain USDC/USDT verification mock (Arbitrum USDT $29)
  const mockTransferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
  const padAddr = (a) => "0x" + "0".repeat(24) + a.toLowerCase().replace(/^0x/, "");
  const fakeReceipt = {
    result: {
      status: "0x1",
      logs: [
        {
          address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", // Arbitrum USDT
          topics: [
            mockTransferTopic,
            padAddr("0x1111111111111111111111111111111111111111"),
            padAddr("0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C"),
          ],
          data: "0x" + (29_000_000n).toString(16).padStart(64, "0"),
        },
      ],
    },
  };
  const order = await verifyOnChainStablecoinOrder(
    { chain: "arbitrum", txHash: "0x" + "a".repeat(64), minUsd: 29 },
    { fetchImpl: async () => ({ json: async () => fakeReceipt }) }
  );
  assert.equal(order.ok, true);
  assert.equal(order.symbol, "USDT");
  assert.equal(order.amountUsd, 29);

  // 5. Full HTTP router & x402 + MCP + HEAD integration test
  const { server, baseUrl } = await startTestServer();
  try {
    const h = await fetch(`${baseUrl}/api/health`);
    assert.equal(h.status, 200);

    const headHome = await fetch(`${baseUrl}/`, { method: "HEAD" });
    assert.equal(headHome.status, 200);

    const headSitemap = await fetch(`${baseUrl}/sitemap.xml`, { method: "HEAD" });
    assert.equal(headSitemap.status, 200);

    const scan = await fetch(`${baseUrl}/api/scan?sample=saas-msa`).then((r) => r.json());
    assert.equal(scan.grade, "F");

    const r402 = await fetch(`${baseUrl}/api/redline-audit`);
    assert.equal(r402.status, 402);
    assert.ok(r402.headers.get("payment-required"));
    assert.ok((r402.headers.get("access-control-expose-headers") || "").includes("PAYMENT-REQUIRED"));
    const body402 = await r402.json();
    assert.equal(body402.accepts[0].amount, "20000");

    // Payment verification fails closed on bad payload
    const badPay = await fetch(`${baseUrl}/api/redline-audit?sample=saas-msa`, {
      headers: { "PAYMENT-SIGNATURE": Buffer.from(JSON.stringify({ x402Version: 2 })).toString("base64") },
    });
    assert.equal(badPay.status, 402);

    // MCP initialize + tools/list + tools/call
    const mcpList = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    }).then((r) => r.json());
    assert.equal(mcpList.result.tools.length, 3);
    assert.ok(mcpList.result.tools.every((t) => t.annotations?.readOnlyHint === true));

    const mcpCall = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "scan_contract_free", arguments: { sample: "clean-mutual-nda" } },
      }),
    }).then((r) => r.json());
    assert.equal(mcpCall.result.structuredContent.grade, "A");

    // Download kit with valid token
    const dl = await fetch(`${baseUrl}/api/download-kit?token=${encodeURIComponent(token)}`);
    assert.equal(dl.status, 200);
    assert.equal(dl.headers.get("content-type"), "application/zip");
  } finally {
    server.close();
  }

  // 6. CLI --scan file & --stdio MCP round-trip
  const tmpFile = path.join(os.tmpdir(), `clauseradar-test-${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, SAMPLE_CONTRACTS["saas-msa"].text, "utf8");
  const cliScan = spawnSync(process.execPath, [path.join(ROOT, "bin/cli.mjs"), "--scan", tmpFile], { encoding: "utf8" });
  fs.unlinkSync(tmpFile);
  assert.equal(cliScan.status, 0);
  const parsedCli = JSON.parse(cliScan.stdout);
  assert.equal(parsedCli.grade, "F");

  const stdioRes = spawnSync(
    process.execPath,
    [path.join(ROOT, "bin/cli.mjs"), "--stdio"],
    { input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n", encoding: "utf8" }
  );
  assert.equal(stdioRes.status, 0);
  const stdioJson = JSON.parse(stdioRes.stdout.trim());
  assert.equal(stdioJson.id, 9);
  assert.equal(stdioJson.result.tools.length, 3);

  console.log("ALL CLAUSERADAR TESTS PASSED (6/6 suites)");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
