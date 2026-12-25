import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { DEFAULT_INPUTS, bySlug, categoryCounts, commercialItems, estimateMonthlyCost, items, ossItems, spendCostRange } from "../src/lib/catalog";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { SUPPORTED_LOCALES, localizePath, stripLocalePrefix } from "../src/lib/i18n-prefix-seo";
import { buildProcurementWorkbook } from "../src/lib/workbook";
import { createApi } from "../src/worker/api";

test("catalog has >= 165 verified items with balanced categories and 1:1 local media", () => {
  assert.ok(items.length >= 165, `expected >= 165, got ${items.length}`);
  assert.ok(commercialItems.length >= 30);
  assert.ok(ossItems.length >= 18);
  const c = categoryCounts();
  for (const k of ["spend-expense", "ap-automation", "procurement-po", "business-travel", "saas-spend"] as const) {
    assert.ok(c[k] >= 20, `category ${k} too small: ${c[k]}`);
  }
  const ld = path.resolve("public/media/items/logos"), pd = path.resolve("public/media/items/previews");
  for (const it of items) {
    assert.ok(fs.existsSync(path.join(ld, `${it.slug}.png`)), `missing logo ${it.slug}`);
    assert.ok(fs.existsSync(path.join(pd, `${it.slug}.jpg`)), `missing preview ${it.slug}`);
  }
});

test("all 30 compare pairs reference real catalog slugs", () => {
  assert.equal(COMPARE_PAIRS.length, 30);
  for (const p of COMPARE_PAIRS) { assert.ok(bySlug.has(p.a), p.a); assert.ok(bySlug.has(p.b), p.b); assert.notEqual(p.a, p.b); }
});

test("24 budget scenarios and 4 guides are unique", () => {
  assert.equal(BUDGET_SCENARIOS.length, 24);
  assert.equal(new Set(BUDGET_SCENARIOS.map((s) => s.slug)).size, 24);
  assert.equal(GUIDES.length, 4);
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, 4);
});

test("pricing estimator handles per_user, freeUpTo, per_invoice, per_trip, bands, and OSS", () => {
  assert.equal(estimateMonthlyCost(bySlug.get("navan")!, { users: 5, invoices: 0, trips: 0, cycle: "annual" }), 0);
  assert.equal(estimateMonthlyCost(bySlug.get("navan")!, { users: 15, invoices: 0, trips: 0, cycle: "annual" }), 150);
  assert.equal(estimateMonthlyCost(bySlug.get("coast")!, { users: 20, invoices: 0, trips: 0, cycle: "annual" }), 90);
  assert.equal(estimateMonthlyCost(bySlug.get("veryfi")!, { users: 5, invoices: 100, trips: 0, cycle: "annual" }), 500);
  assert.equal(estimateMonthlyCost(bySlug.get("itilite")!, { users: 5, invoices: 0, trips: 10, cycle: "annual" }), 70);
  assert.equal(estimateMonthlyCost(bySlug.get("melio")!, { users: 1, invoices: 10, trips: 0, cycle: "annual" }), 0);
  assert.equal(estimateMonthlyCost(bySlug.get("actual-budget")!, DEFAULT_INPUTS), 0);
  const r = spendCostRange(DEFAULT_INPUTS);
  assert.ok(r.count > 15 && r.low > 0 && r.high >= r.low);
});

test("workbook builds valid ZIP xlsx bytes", () => {
  const s = buildProcurementWorkbook({ mode: "sample", inputs: DEFAULT_INPUTS });
  const p = buildProcurementWorkbook({ mode: "pro", inputs: DEFAULT_INPUTS });
  assert.equal(s[0], 0x50); assert.equal(s[1], 0x4b);
  assert.ok(p.byteLength > s.byteLength);
});

test("16-locale path helpers round-trip cleanly", () => {
  assert.equal(SUPPORTED_LOCALES.length, 16);
  for (const loc of SUPPORTED_LOCALES) assert.equal(stripLocalePrefix(localizePath("/compare/ramp-vs-brex", loc)), "/compare/ramp-vs-brex");
});

test("API health returns catalog metrics", async () => {
  const app = createApi();
  const res = await app.request("https://spendbrant.windseed.app/api/health");
  assert.equal(res.status, 200);
  const body = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(body.ok, true); assert.equal(body.productId, "spend-brant-dir"); assert.equal(body.count, items.length); assert.ok(body.priced >= 50);
});

test("API enforces CSRF 403, 415 media check, empty sign-out, and auth gates", async () => {
  const app = createApi();
  assert.equal((await app.request("https://spendbrant.windseed.app/api/submissions", { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}" })).status, 403);
  assert.equal((await app.request("https://spendbrant.windseed.app/api/submissions", { method: "POST", headers: { Origin: "https://spendbrant.windseed.app", "Content-Type": "text/plain", "Content-Length": "4" }, body: "test" })).status, 415);
  const out = await app.request("https://spendbrant.windseed.app/api/account/logout", { method: "POST", headers: { Origin: "https://spendbrant.windseed.app" } });
  assert.notEqual(out.status, 415); assert.notEqual(out.status, 403);
  assert.equal((await app.request("https://spendbrant.windseed.app/api/export/workbook?mode=pro")).status, 401);
  assert.equal((await app.request("https://spendbrant.windseed.app/api/export/workbook?mode=sample")).status, 200);
  assert.equal((await app.request("https://spendbrant.windseed.app/api/presets", { method: "POST", headers: { Origin: "https://spendbrant.windseed.app", "Content-Type": "application/json" }, body: JSON.stringify({ label: "T", users: 25 }) })).status, 401);
});
