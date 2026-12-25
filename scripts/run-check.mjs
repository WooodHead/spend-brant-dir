import { chromium } from "playwright-core";
const BASE = process.env.CHECK_URL || "https://spendbrant.windseed.app";
const MODE = process.argv[2] || "verify";
const checks = [
  ["/", 200, "SpendBrant"],
  ["/zh", 200, "真实账单"],
  ["/ja", 200, "SpendBrant"],
  ["/de", 200, "SpendBrant"],
  ["/es", 200, "SpendBrant"],
  ["/compare", 200, "Ramp vs Brex"],
  ["/compare/ramp-vs-brex", 200, "Brex"],
  ["/compare/expensify-vs-zoho-expense", 200, "Expensify"],
  ["/budget", 200, "25"],
  ["/budget/startup-10-users-annual", 200, "10"],
  ["/guides", 200, "2026"],
  ["/guides/corporate-spend-and-expense-pricing-2026", 200, "<table"],
  ["/zh/guides/corporate-spend-and-expense-pricing-2026", 200, "<table"],
  ["/guides/open-source-finance-and-finops-audit-2026", 200, "MIT"],
  ["/tools/ramp", 200, "$15"],
  ["/tools/brex", 200, "$12"],
  ["/tools/bill", 200, "$49"],
  ["/tools/actual-budget", 200, "MIT"],
  ["/pricing", 200, "$12"],
  ["/export", 200, "Excel"],
  ["/submit", 200, "29"],
  ["/account", 200, "Google"],
  ["/privacy", 200, "Dodo"],
  ["/terms", 200, "2026"],
  ["/refund", 200, "14"],
  ["/media-credits", 200, "trademark"],
  ["/api/health", 200, "spend-brant-dir"],
  ["/api/discovery/items", 200, "items"],
  ["/robots.txt", 200, "sitemap.xml"],
  ["/llms.txt", 200, "SpendBrant"],
  ["/this-route-does-not-exist-404-check", 404, "noindex"],
];
let pass = 0, fail = 0;
for (const [p, expected, needle] of checks) {
  const res = await fetch(`${BASE}${p}`);
  const txt = await res.text();
  const ok = res.status === expected && txt.toLowerCase().includes(String(needle).toLowerCase());
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${res.status} ${p}`);
  if (ok) pass++; else fail++;
}
if (MODE === "verify") {
  console.log(`VERIFY RESULT: ${pass}/${checks.length} PASS`);
  if (fail > 0) process.exit(1);
  console.log("ALL VERIFY CHECKS PASSED");
  process.exit(0);
}
const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle", timeout: 25000 });
  await page.getByRole("button", { name: "100", exact: true }).click();
  await page.waitForTimeout(200);
  await page.getByRole("tab", { name: /AP/i }).click();
  await page.waitForTimeout(200);
  const rows = await page.locator("table.sb-table tbody tr").count();
  if (rows < 15) throw new Error(`Expected >= 15 AP rows, got ${rows}`);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  if (!ov) throw new Error("Horizontal overflow on 390px");
  if ((await fetch(`${BASE}/api/export/workbook?mode=sample&users=100`)).status !== 200) throw new Error("Sample export failed");
  if ((await fetch(`${BASE}/api/export/workbook?mode=pro`)).status !== 401) throw new Error("Pro auth gate failed");
  await ctx.close();
} finally { await browser.close(); }
if (errors.length) { console.error("ERRORS:", errors); process.exit(1); }
console.log("[PASS] SM-08 integration checks (desktop + ledger + 390px + workbook + auth gate)");
