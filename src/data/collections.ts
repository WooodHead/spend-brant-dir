import type { CategorySlug } from "../lib/catalog";

export interface ComparePair { slug: string; a: string; b: string; title: string; summary: string; }
export interface BudgetScenario { slug: string; titleEn: string; titleZh: string; category: CategorySlug | "all"; users: number; invoices: number; trips: number; cycle: "annual" | "monthly"; }
export interface GuideMeta { slug: string; titleEn: string; titleZh: string; summaryEn: string; summaryZh: string; publishedDate: string; }

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "ramp-vs-brex", a: "ramp", b: "brex", title: "Ramp vs Brex", summary: "Free card tiers and $12–$15/user/mo paid spend controls compared." },
  { slug: "ramp-vs-expensify", a: "ramp", b: "expensify", title: "Ramp vs Expensify", summary: "Ramp Free/$15 Plus vs Expensify Free/$5 Collect/$9 Control." },
  { slug: "brex-vs-expensify", a: "brex", b: "expensify", title: "Brex vs Expensify", summary: "Global corporate card controls vs lightweight receipt automation." },
  { slug: "expensify-vs-zoho-expense", a: "expensify", b: "zoho-expense", title: "Expensify vs Zoho Expense", summary: "$5–$9/member vs $3–$5/user/mo annual expense plans." },
  { slug: "ramp-vs-navan", a: "ramp", b: "navan", title: "Ramp vs Navan", summary: "Both price at $15/user/mo paid — check free-seat rules." },
  { slug: "brex-vs-navan", a: "brex", b: "navan", title: "Brex vs Navan", summary: "Card-first platform vs free-for-5-users travel & expense suite." },
  { slug: "ramp-vs-payhawk", a: "ramp", b: "payhawk", title: "Ramp vs Payhawk", summary: "Per-seat pricing vs $299–$449/mo flat starter bands." },
  { slug: "coast-vs-ramp", a: "coast", b: "ramp", title: "Coast vs Ramp", summary: "$50 base (10 users) + $4/user vs per-seat card pricing." },
  { slug: "mercury-vs-ramp", a: "mercury", b: "ramp", title: "Mercury vs Ramp", summary: "Core banking ($0 / $35 Plus) vs corporate spend controls." },
  { slug: "bill-vs-tipalti", a: "bill", b: "tipalti", title: "BILL vs Tipalti", summary: "$49–$89/user/mo AP/AR vs $99–$249/mo unlimited-user tiers." },
  { slug: "bill-vs-melio", a: "bill", b: "melio", title: "BILL vs Melio", summary: "Per-user mid-market AP vs $0–$80/mo small-business bill pay." },
  { slug: "bill-vs-routable", a: "bill", b: "routable", title: "BILL vs Routable", summary: "Per-seat Essentials/Corporate vs $1,250/mo Growth flat tier." },
  { slug: "bill-vs-plooto", a: "bill", b: "plooto", title: "BILL vs Plooto", summary: "Mid-market AP suite vs $9/$32/$99/mo flat AP/AR bands." },
  { slug: "tipalti-vs-routable", a: "tipalti", b: "routable", title: "Tipalti vs Routable", summary: "Global AP starting at $99/mo vs $1,250/mo payout automation." },
  { slug: "melio-vs-plooto", a: "melio", b: "plooto", title: "Melio vs Plooto", summary: "Small-team ACH & card bill pay plans compared side by side." },
  { slug: "hubdoc-vs-dokka", a: "hubdoc", b: "dokka", title: "Hubdoc vs Dokka", summary: "$12/mo receipt fetching vs $400/mo annual AP automation." },
  { slug: "hubdoc-vs-melio", a: "hubdoc", b: "melio", title: "Hubdoc vs Melio", summary: "$12/mo receipt capture vs $0–$80/mo ACH & vendor bill pay." },
  { slug: "veryfi-vs-nanonets", a: "veryfi", b: "nanonets", title: "Veryfi vs Nanonets", summary: "$0.08/receipt ($500 min) vs pay-as-you-go OCR credits." },
  { slug: "plooto-vs-tipalti", a: "plooto", b: "tipalti", title: "Plooto vs Tipalti", summary: "$9/$32/$99/mo flat AP vs $99–$249/mo global payouts." },
  { slug: "precoro-vs-tradogram", a: "precoro", b: "tradogram", title: "Precoro vs Tradogram", summary: "$499/$999/mo procurement vs $99/mo core PO workflows." },
  { slug: "precoro-vs-procuredesk", a: "precoro", b: "procuredesk", title: "Precoro vs ProcureDesk", summary: "$499–$999/mo vs $830–$1,250/mo annual P2P plans." },
  { slug: "controlhub-vs-precoro", a: "controlhub", b: "precoro", title: "ControlHub vs Precoro", summary: "$249/mo promo P2P vs $499/mo Core procurement." },
  { slug: "zapro-vs-precoro", a: "zapro", b: "precoro", title: "Zapro vs Precoro", summary: "From $699/mo vs $499–$999/mo procurement automation." },
  { slug: "spendwise-vs-tradogram", a: "spendwise", b: "tradogram", title: "Spendwise vs Tradogram", summary: "$9–$19/user/mo PO tool vs $99/mo flat core plan." },
  { slug: "itilite-vs-trutrip", a: "itilite", b: "trutrip", title: "ITILITE vs TruTrip", summary: "$7–$10/trip booking fees vs $4/user/mo travel plan." },
  { slug: "navan-vs-itilite", a: "navan", b: "itilite", title: "Navan vs ITILITE", summary: "Per-user expense & travel vs per-trip booking pricing." },
  { slug: "substly-vs-binadox", a: "substly", b: "binadox", title: "Substly vs Binadox", summary: "$105/mo annual SaaS tracking vs $99/$299/mo cloud+SaaS." },
  { slug: "setyl-vs-substly", a: "setyl", b: "substly", title: "Setyl vs Substly", summary: "From $300/mo IT & SaaS ops vs $105/mo annual SaaS spend." },
  { slug: "vantage-vs-binadox", a: "vantage", b: "binadox", title: "Vantage vs Binadox", summary: "$30/$200/mo cloud FinOps vs $99/$299/mo SaaS + cloud." },
  { slug: "invoiceninja-vs-bigcapital", a: "invoiceninja", b: "bigcapital", title: "Invoice Ninja vs Bigcapital", summary: "Elastic-2.0 invoicing vs AGPL-3.0 self-hosted accounting." },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "startup-10-users-annual", titleEn: "Startup (10 Users · Annual)", titleZh: "初创团队 10 人（年付）", category: "spend-expense", users: 10, invoices: 30, trips: 3, cycle: "annual" },
  { slug: "startup-10-users-monthly", titleEn: "Startup (10 Users · Monthly)", titleZh: "初创团队 10 人（月付）", category: "spend-expense", users: 10, invoices: 30, trips: 3, cycle: "monthly" },
  { slug: "smb-25-users-annual", titleEn: "SMB Finance (25 Users · Annual)", titleZh: "小型企业 25 人（年付）", category: "spend-expense", users: 25, invoices: 100, trips: 10, cycle: "annual" },
  { slug: "smb-25-users-monthly", titleEn: "SMB Finance (25 Users · Monthly)", titleZh: "小型企业 25 人（月付）", category: "spend-expense", users: 25, invoices: 100, trips: 10, cycle: "monthly" },
  { slug: "growth-50-users-annual", titleEn: "Growth Team (50 Users · Annual)", titleZh: "成长企业 50 人（年付）", category: "spend-expense", users: 50, invoices: 200, trips: 20, cycle: "annual" },
  { slug: "midmarket-100-users-annual", titleEn: "Mid-Market (100 Users · Annual)", titleZh: "中型企业 100 人（年付）", category: "spend-expense", users: 100, invoices: 400, trips: 40, cycle: "annual" },
  { slug: "enterprise-250-users-annual", titleEn: "Enterprise (250 Users · Annual)", titleZh: "大型团队 250 人（年付）", category: "spend-expense", users: 250, invoices: 1000, trips: 80, cycle: "annual" },
  { slug: "enterprise-500-users-annual", titleEn: "Enterprise (500 Users · Annual)", titleZh: "集团企业 500 人（年付）", category: "spend-expense", users: 500, invoices: 2500, trips: 150, cycle: "annual" },
  { slug: "ap-small-50-invoices", titleEn: "AP Team (50 Invoices / mo)", titleZh: "应付团队（月 50 张账单）", category: "ap-automation", users: 5, invoices: 50, trips: 0, cycle: "annual" },
  { slug: "ap-mid-250-invoices", titleEn: "AP Team (250 Invoices / mo)", titleZh: "应付团队（月 250 张账单）", category: "ap-automation", users: 15, invoices: 250, trips: 0, cycle: "annual" },
  { slug: "ap-high-1000-invoices", titleEn: "AP Ops (1,000 Invoices / mo)", titleZh: "应付运营（月 1,000 张账单）", category: "ap-automation", users: 30, invoices: 1000, trips: 0, cycle: "annual" },
  { slug: "ap-scale-5000-invoices", titleEn: "High-Volume AP (5,000 Invoices)", titleZh: "高频应付（月 5,000 张账单）", category: "ap-automation", users: 60, invoices: 5000, trips: 0, cycle: "annual" },
  { slug: "proc-small-10-users", titleEn: "Procurement (10 Users)", titleZh: "采购审批（10 席位）", category: "procurement-po", users: 10, invoices: 80, trips: 0, cycle: "annual" },
  { slug: "proc-mid-50-users", titleEn: "Procurement (50 Users)", titleZh: "采购审批（50 席位）", category: "procurement-po", users: 50, invoices: 250, trips: 0, cycle: "annual" },
  { slug: "proc-ent-200-users", titleEn: "Procurement (200 Users)", titleZh: "采购审批（200 席位）", category: "procurement-po", users: 200, invoices: 800, trips: 0, cycle: "annual" },
  { slug: "travel-light-5-trips", titleEn: "Light Travel (5 Trips / mo)", titleZh: "低频差旅（月 5 次）", category: "business-travel", users: 15, invoices: 20, trips: 5, cycle: "annual" },
  { slug: "travel-sales-25-trips", titleEn: "Sales Travel (25 Trips / mo)", titleZh: "销售差旅（月 25 次）", category: "business-travel", users: 40, invoices: 60, trips: 25, cycle: "annual" },
  { slug: "travel-heavy-100-trips", titleEn: "Heavy Travel (100 Trips / mo)", titleZh: "高频差旅（月 100 次）", category: "business-travel", users: 120, invoices: 200, trips: 100, cycle: "annual" },
  { slug: "saas-spend-25-seats", titleEn: "SaaS Spend (25 Employees)", titleZh: "SaaS 管控（25 人）", category: "saas-spend", users: 25, invoices: 40, trips: 0, cycle: "annual" },
  { slug: "saas-spend-100-seats", titleEn: "SaaS Spend (100 Employees)", titleZh: "SaaS 管控（100 人）", category: "saas-spend", users: 100, invoices: 120, trips: 0, cycle: "annual" },
  { slug: "saas-spend-500-seats", titleEn: "SaaS & FinOps (500 Employees)", titleZh: "SaaS 与云成本（500 人）", category: "saas-spend", users: 500, invoices: 400, trips: 0, cycle: "annual" },
  { slug: "full-stack-25-users", titleEn: "Full Stack (25u · 100 inv · 10 trips)", titleZh: "综合方案（25人·100账单·10差旅）", category: "all", users: 25, invoices: 100, trips: 10, cycle: "annual" },
  { slug: "full-stack-100-users", titleEn: "Full Stack (100u · 400 inv · 35 trips)", titleZh: "综合方案（100人·400账单·35差旅）", category: "all", users: 100, invoices: 400, trips: 35, cycle: "annual" },
  { slug: "full-stack-250-users", titleEn: "Full Stack (250u · 1k inv · 80 trips)", titleZh: "综合方案（250人·千账单·80差旅）", category: "all", users: 250, invoices: 1000, trips: 80, cycle: "annual" },
];

export const GUIDES: GuideMeta[] = [
  { slug: "corporate-spend-and-expense-pricing-2026", titleEn: "2026 Corporate Spend & Expense Management Pricing Benchmark", titleZh: "2026 企业费用报销与商务卡软件定价基准报告", summaryEn: "Compare Ramp, Brex, Expensify, Zoho Expense, Navan, Coast, Payhawk, and Mercury from 10 to 500 users.", summaryZh: "横向测算 10 到 500 人规模下主流费用报销与商务卡平台的年付及月付真实支出。", publishedDate: "2026-12-25" },
  { slug: "ap-automation-and-invoice-fees-2026", titleEn: "2026 AP Automation, Bill Pay & Invoice OCR Fee Guide", titleZh: "2026 应付账款自动化与票据识别费用对比指南", summaryEn: "Cost ladders across BILL, Tipalti, Melio, Routable, Plooto, Dokka, Hubdoc, Veryfi, and Nanonets.", summaryZh: "拆解按席位、固定分档与按票据量计费的应付账款平台及 FX 与支票附加费。", publishedDate: "2026-12-25" },
  { slug: "procurement-travel-and-saas-spend-2026", titleEn: "2026 Procurement, Business Travel & SaaS Spend Pricing Guide", titleZh: "2026 采购审批、企业差旅与 SaaS 及云成本软件定价指南", summaryEn: "Verified rate cards for Precoro, Tradogram, ProcureDesk, ControlHub, Zapro, ITILITE, Substly, Binadox, and Vantage.", summaryZh: "汇总采购订单、企业差旅预订与 SaaS/云支出管控平台公开分档与选型计算。", publishedDate: "2026-12-25" },
  { slug: "open-source-finance-and-finops-audit-2026", titleEn: "2026 Open-Source Finance, Invoicing & FinOps Software Audit", titleZh: "2026 开源自托管开票、财务与云成本软件许可审查", summaryEn: "License and maintenance audit of all verified MIT, Apache-2.0, GPL-3.0, AGPL-3.0, LGPL-3.0, and Elastic-2.0 finance repos.", summaryZh: "逐项核对全部已核验开源财务与 FinOps 仓库的授权许可、星标与自托管成本。", publishedDate: "2026-12-25" },
];
