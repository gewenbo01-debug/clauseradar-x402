/**
 * Core configuration for ClauseRadar x402.
 */

export const SERVICE_ID = "clauseradar-x402";
export const SERVICE_NAME = "ClauseRadar x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://clauseradar.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/clauseradar-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/clauseradar-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/clauseradar-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/29";

export const LICENSE_SIGNING_SECRET =
  process.env.CLAUSERADAR_LICENSE_SECRET || "clauseradar-x402-contract-vault-secret-2026";

export const PRICING = {
  redlineAuditAtomic: "20000", // $0.02 USDC on Base
  kitUsd: 29,
  kitAtomic: 29_000_000,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    tokens: {
      USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 },
    },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const CLAUSERADAR_GUIDES = [
  {
    slug: "freelance-msa-red-flags",
    title: "7 Buried Freelance MSA Red Flags That Cost Agencies $15k+ (and How to Redline Them)",
    description:
      "Spot unlimited liability, background IP theft, Net-90 payment stalls, and missing kill fees in client MSAs before signing.",
    keyword: "freelance msa red flags",
    faqQ: "What is the most dangerous clause in a freelance or agency Master Services Agreement?",
    faqA: "Uncapped liability combined with broad 'all inventions conceived' IP assignment without a Background IP carve-out can expose your entire business and reusable starter code to total claim.",
    bodyParagraphs: [
      "Standard enterprise vendor MSAs are drafted to shift 100% of operational and legal risk onto small agencies and solo consultants. Signing without a redline often means accepting unlimited damages on a $10,000 fixed-fee project.",
      "ClauseRadar x402 scans any MSA or SOW against 15 deterministic risk patterns in under 50ms and generates ready-to-paste counter-clauses so you never negotiate from a blank page.",
    ],
  },
  {
    slug: "saas-ai-data-training-clause",
    title: "Spotting Hidden AI Model Training Clauses in SaaS Terms of Service & Vendor DPAs",
    description:
      "Detect perpetual royalty-free data licenses and prompt/output model training rights buried inside SaaS vendor terms.",
    keyword: "saas ai data training clause",
    faqQ: "How do SaaS vendors claim rights to train AI models on customer data?",
    faqA: "Many Terms of Service include broad 'improve our services and machine learning models' or 'perpetual, irrevocable, worldwide license to Customer Content' language without an explicit enterprise opt-out.",
    bodyParagraphs: [
      "Before connecting an AI agent, CRM, or codebase to a SaaS API, procurement teams must verify that inputs and outputs are excluded from foundation-model training.",
      "Use ClauseRadar's free /api/scan endpoint or $0.02 Base USDC /api/redline-audit to inspect live public Terms URLs and generate a clean AI Data Opt-Out Rider.",
    ],
  },
  {
    slug: "unlimited-liability-cap-negotiation",
    title: "How to Negotiate Unlimited Liability Caps Down to 1x Fees Paid",
    description:
      "Turn uncapped indemnity and consequential damages exposure into a balanced 12-month fee cap with clean copy-paste wording.",
    keyword: "unlimited liability cap clause",
    faqQ: "What is a standard commercial liability cap for SaaS and software consulting?",
    faqA: "Standard market terms cap total aggregate liability at the fees actually paid by the customer in the 12 months preceding the claim, with mutual exclusion of indirect or consequential damages.",
    bodyParagraphs: [
      "Uncapped liability makes a $5,000 software contract uninsurable. Even if the client refuses to delete the indemnity section, adding a mutual 12-month fee cap protects your downside immediately.",
      "Grab the $29 ClauseRadar Contract Vault for tested liability cap riders, mutual NDA templates, and polite redline email scripts.",
    ],
  },
  {
    slug: "nda-non-compete-trap-checklist",
    title: "NDA & Non-Compete Trap Checklist for Indie Founders and AI Consultants",
    description:
      "Catch disguised 24-month non-competes, residuals clauses, and customer-solicitation bans hiding inside routine Mutual NDAs.",
    keyword: "nda non compete trap",
    faqQ: "Can an NDA secretly act as a non-compete agreement?",
    faqA: "Yes. Overbroad 'non-circumvention', 'residuals', or 'competing product restriction' sentences inside an NDA can bar you from working in an entire vertical for years.",
    bodyParagraphs: [
      "An NDA should protect defined Confidential Information for 2–3 years—not restrict your right to build software for other clients in the same industry.",
      "Run any NDA through ClauseRadar's deterministic 15-point scanner or CLI (`npx -y github:gewenbo01-debug/clauseradar-x402 --scan nda.txt`) before adding your signature.",
    ],
  },
  {
    slug: "net-60-payment-terms-kill-fee",
    title: "Fixing Net-60 / Net-90 Payment Delays and Missing Kill Fees in Client Contracts",
    description:
      "Replace Net-90 stalls and termination-for-convenience loopholes with Net-15 milestones, 1.5% late interest, and a 25% kill fee.",
    keyword: "net 60 payment terms kill fee",
    faqQ: "Why is termination for convenience dangerous without a kill fee?",
    faqA: "If a client can cancel at any time for convenience without paying a kill fee or committed milestone charges, you absorb 100% of reserved capacity and sunk setup costs.",
    bodyParagraphs: [
      "Combining Net-90 payment terms with zero late-payment interest turns solo developers into interest-free banks for larger buyers.",
      "ClauseRadar flags delayed payment windows, pay-when-paid traps, and zero-penalty cancellation clauses automatically, pairing each with a concise redline.",
    ],
  },
];
