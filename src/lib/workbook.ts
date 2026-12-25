import { commercialItems, ossItems, type CatalogItem, type SpendInputs, estimateMonthlyCost } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export function buildProcurementWorkbook(opts: { mode: "sample" | "pro"; inputs: SpendInputs }): Uint8Array {
  const { mode, inputs } = opts;
  const activeRate = (it: CatalogItem) =>
    !it.rate ? 0 : inputs.cycle === "annual" ? it.rate.annualMonthly : it.rate.monthlyRate;

  const expComm = commercialItems.filter((x) => x.cat === "spend-expense" || x.cat === "business-travel");
  const apComm = commercialItems.filter((x) => x.cat === "ap-automation");
  const procComm = commercialItems.filter((x) => x.cat === "procurement-po" || x.cat === "saas-spend");

  const selExp = mode === "pro" ? expComm : expComm.slice(0, 5);
  const selAp = mode === "pro" ? apComm : apComm.slice(0, 5);
  const selProc = mode === "pro" ? procComm : procComm.slice(0, 5);

  const hdr = (labels: string[]): Cell[] => labels.map((v) => ({ v, s: 1 }));
  const txt = (v: string): Cell => ({ v, s: 0 });
  const num = (v: number): Cell => ({ v, s: 0 });
  const cur = (v: number, f?: string): Cell => (f ? { v, f, s: 2 } : { v, s: 2 });
  const curBold = (v: number, f: string): Cell => ({ v, f, s: 3 });

  const buildSheet = (name: string, list: CatalogItem[]): Sheet => {
    const rows: Cell[][] = [
      hdr(["Platform", "Category", "Billing Unit", "Plan", "Base $/mo", "Rate $/unit", "Est. Monthly", "Est. Annual", "Verified Source"]),
    ];
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const r = it.rate!;
      const rowNum = i + 2;
      const base = r.baseMonthly || 0;
      const rate = activeRate(it);
      const isFlat = r.unit === "flat_tier" || Boolean(r.bands?.length);
      const estMo = estimateMonthlyCost(it, inputs) || 0;
      const estAnn = Math.round(estMo * 12 * 100) / 100;
      const minFee = r.minMonthly || 0;
      let fMo: string;
      if (isFlat) {
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum})` : `E${rowNum}+F${rowNum}`;
      } else if (r.unit === "per_user") {
        const qty = r.freeUpTo ? `MAX(0,'Inputs & Summary'!$B$3-${r.freeUpTo})` : `'Inputs & Summary'!$B$3`;
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum}*${qty})` : `E${rowNum}+F${rowNum}*${qty}`;
      } else if (r.unit === "per_invoice") {
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum}*'Inputs & Summary'!$B$4)` : `E${rowNum}+F${rowNum}*'Inputs & Summary'!$B$4`;
      } else {
        fMo = minFee > 0 ? `MAX(${minFee},E${rowNum}+F${rowNum}*'Inputs & Summary'!$B$5)` : `E${rowNum}+F${rowNum}*'Inputs & Summary'!$B$5`;
      }
      rows.push([
        txt(it.name),
        txt(it.cat),
        txt(r.unit),
        txt(r.planName),
        cur(isFlat ? 0 : base),
        cur(isFlat ? estMo : rate),
        cur(estMo, fMo),
        cur(estAnn, `G${rowNum}*12`),
        txt(it.pricingUrl || it.url),
      ]);
    }
    const last = list.length + 1;
    const sum = list.reduce((s, it) => s + (estimateMonthlyCost(it, inputs) || 0), 0);
    const avg = list.length ? Math.round((sum / list.length) * 100) / 100 : 0;
    const min = list.length ? Math.min(...list.map((it) => estimateMonthlyCost(it, inputs) || 0)) : 0;
    const max = list.length ? Math.max(...list.map((it) => estimateMonthlyCost(it, inputs) || 0)) : 0;
    rows.push([txt("AVERAGE"), txt(""), txt(""), txt(""), cur(0), cur(0), curBold(avg, list.length ? `AVERAGE(G2:G${last})` : "0"), curBold(Math.round(avg * 12 * 100) / 100, list.length ? `AVERAGE(H2:H${last})` : "0"), txt("")]);
    rows.push([txt("MIN / MAX"), txt(""), txt(""), txt(""), cur(0), cur(0), curBold(min, list.length ? `MIN(G2:G${last})` : "0"), curBold(max, list.length ? `MAX(G2:G${last})` : "0"), txt("")]);
    return { name, widths: [24, 18, 13, 22, 11, 13, 15, 16, 42], rows };
  };

  const sExp = buildSheet("Expense & Travel", selExp);
  const sAp = buildSheet("AP Automation", selAp);
  const sProc = buildSheet("Procurement & SaaS", selProc);

  const avgOf = (list: CatalogItem[]) => list.length ? Math.round((list.reduce((s, it) => s + (estimateMonthlyCost(it, inputs) || 0), 0) / list.length) * 100) / 100 : 0;
  const aExp = avgOf(selExp), aAp = avgOf(selAp), aProc = avgOf(selProc);

  const summaryRows: Cell[][] = [
    hdr(["Parameter / Metric", "Value", "Annualized", "Notes"]),
    [txt("Workbook Edition"), txt(mode === "pro" ? "Pro Full Catalog (2026)" : "Free Sample Preview"), txt(""), txt("Informational estimate only — not financial, tax, or audit advice.")],
    [txt("Active Employees / Seats"), num(inputs.users), txt(""), txt("Drives per-user expense, card & travel tools")],
    [txt("Monthly Vendor Invoices"), num(inputs.invoices), txt(""), txt("Drives per-invoice AP automation tools")],
    [txt("Monthly Business Trips"), num(inputs.trips), txt(""), txt("Drives per-trip corporate travel tools")],
    [txt("Billing Cycle"), txt(inputs.cycle), txt(""), txt("Verified 2026 USD rate cards")],
    [txt("Avg. Expense & Travel"), cur(aExp, `'Expense & Travel'!G${selExp.length + 2}`), cur(Math.round(aExp * 12 * 100) / 100, "B7*12"), txt(`${selExp.length} plans`)],
    [txt("Avg. AP Automation"), cur(aAp, `'AP Automation'!G${selAp.length + 2}`), cur(Math.round(aAp * 12 * 100) / 100, "B8*12"), txt(`${selAp.length} plans`)],
    [txt("Avg. Procurement & SaaS"), cur(aProc, `'Procurement & SaaS'!G${selProc.length + 2}`), cur(Math.round(aProc * 12 * 100) / 100, "B9*12"), txt(`${selProc.length} plans`)],
    [txt("Combined Benchmark Stack"), curBold(Math.round((aExp + aAp + aProc) * 100) / 100, "SUM(B7:B9)"), curBold(Math.round((aExp + aAp + aProc) * 12 * 100) / 100, "SUM(C7:C9)"), txt("Sum of category averages")],
    [txt("Verified Open-Source Projects"), num(ossItems.length), txt(""), txt("Listed on sheet 5")],
  ];

  const ossRows: Cell[][] = [
    hdr(["Project", "Category", "License", "Stars", "Software Fee", "Operational Note", "Repository"]),
    ...(mode === "pro" ? ossItems : ossItems.slice(0, 6)).map((it) => [
      txt(it.name), txt(it.cat), txt(it.license || "OSS"), num(it.stars || 0), cur(0), txt("Budget hosting, backups, and security updates separately."), txt(it.repo || it.url),
    ]),
  ];

  const feeSheet: Sheet = {
    name: "OSS & Fee Audit",
    widths: [24, 18, 14, 12, 14, 42, 42],
    rows: [
      ...ossRows,
      [txt(""), txt(""), txt(""), txt(""), txt(""), txt(""), txt("")],
      hdr(["Common Hidden Finance Fees", "Billing Trigger", "Typical Range", "Buyer Check", "Unit Est.", "Contract Question", "Category"]),
      [txt("International wire / FX"), txt("Per cross-border bill"), txt("$15–$35 + 0.5%–3% FX"), txt("Compare FX markup"), cur(20), txt("Ask for exact spot-rate spread in writing."), txt("ap-automation")],
      [txt("Paper check mailing"), txt("Per check"), txt("$1.50–$2.50"), txt("Check included quota"), cur(1.99), txt("Verify postage surcharge rules."), txt("ap-automation")],
      [txt("ERP two-way sync"), txt("Per month or tier"), txt("Often gated to higher plans"), txt("Check NetSuite/QBO"), cur(0), txt("Confirm if ERP sync requires annual upgrade."), txt("spend-expense")],
      [txt("Card cashback clawback"), txt("Terms"), txt("Requires min spend"), txt("Verify reward terms"), cur(0), txt("Confirm rebate exclusions before budgeting."), txt("spend-expense")],
    ],
  };

  return buildXlsxBytes([
    { name: "Inputs & Summary", widths: [34, 24, 16, 44], rows: summaryRows },
    sExp, sAp, sProc, feeSheet,
  ]);
}
