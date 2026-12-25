import rawCatalog from "../data/catalog.json";

export type CategorySlug =
  | "spend-expense"
  | "ap-automation"
  | "procurement-po"
  | "business-travel"
  | "saas-spend";

export type PricingModel = "commercial" | "freemium" | "oss" | "quote";

export type RateUnit =
  | "per_user"
  | "per_invoice"
  | "per_trip"
  | "flat_tier"
  | "open_source";

export interface RateBand {
  upTo: number;
  annualMonthly: number;
  monthlyRate: number;
}

export interface RateCard {
  unit: RateUnit;
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  baseMonthly?: number;
  minMonthly?: number;
  freeUpTo?: number;
  freeTier?: boolean;
  bands?: RateBand[];
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface CatalogItem {
  slug: string;
  name: string;
  url: string;
  pricingUrl: string;
  cat: CategorySlug;
  desc: string;
  model: PricingModel;
  rate?: RateCard;
  repo?: string;
  stars?: number;
  license?: string;
}

export interface SpendInputs {
  users: number;
  invoices: number;
  trips: number;
  cycle: "annual" | "monthly";
  mix?: CategorySlug | "all";
}

export const DEFAULT_INPUTS: SpendInputs = {
  users: 25,
  invoices: 100,
  trips: 10,
  cycle: "annual",
  mix: "all",
};

export const CATEGORIES: Array<{ slug: CategorySlug; en: string; zh: string }> = [
  { slug: "spend-expense", en: "Spend & Expense", zh: "费用与报销" },
  { slug: "ap-automation", en: "AP Automation", zh: "应付账款自动化" },
  { slug: "procurement-po", en: "Procurement & PO", zh: "采购与订单审批" },
  { slug: "business-travel", en: "Business Travel", zh: "企业差旅管理" },
  { slug: "saas-spend", en: "SaaS & Cloud Spend", zh: "SaaS 与云成本" },
];

export const items: CatalogItem[] = (rawCatalog as { items: CatalogItem[] }).items;
export const bySlug = new Map<string, CatalogItem>(items.map((x) => [x.slug, x]));
export const pricedItems = items.filter((x) => Boolean(x.rate));
export const commercialItems = items.filter((x) => x.model !== "oss" && Boolean(x.rate));
export const ossItems = items.filter((x) => x.model === "oss");

export function safeExternalHref(url: string | undefined): string {
  if (!url) return "#";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

export function estimateMonthlyCost(item: CatalogItem, inputs: SpendInputs): number | null {
  const r = item.rate;
  if (!r) return null;
  if (r.unit === "open_source") return 0;

  const pick = (b: { annualMonthly: number; monthlyRate: number }) =>
    inputs.cycle === "annual" ? b.annualMonthly : b.monthlyRate;

  const users = Math.max(1, inputs.users);
  if (r.bands && r.bands.length > 0) {
    const matched = r.bands.find((b) => users <= b.upTo) || r.bands[r.bands.length - 1];
    return Math.round(Math.max(r.minMonthly || 0, pick(matched)) * 100) / 100;
  }
  if (r.unit === "per_user") {
    if (r.freeUpTo && users <= r.freeUpTo) return 0;
    const billable = r.freeUpTo ? Math.max(0, users - r.freeUpTo) : users;
    return Math.round(Math.max(r.minMonthly || 0, (r.baseMonthly || 0) + billable * pick(r)) * 100) / 100;
  }
  if (r.unit === "per_invoice") {
    const qty = Math.max(0, inputs.invoices);
    return Math.round(Math.max(r.minMonthly || 0, (r.baseMonthly || 0) + qty * pick(r)) * 100) / 100;
  }
  if (r.unit === "per_trip") {
    const qty = Math.max(0, inputs.trips);
    return Math.round(Math.max(r.minMonthly || 0, (r.baseMonthly || 0) + qty * pick(r)) * 100) / 100;
  }
  return Math.round(Math.max(r.minMonthly || 0, pick(r)) * 100) / 100;
}

export function spendCostRange(inputs: SpendInputs): { low: number; high: number; count: number } {
  const pool = inputs.mix && inputs.mix !== "all" ? commercialItems.filter((x) => x.cat === inputs.mix) : commercialItems;
  const costs = pool.map((x) => estimateMonthlyCost(x, inputs)).filter((v): v is number => v !== null && v > 0).sort((a, b) => a - b);
  if (!costs.length) return { low: 0, high: 0, count: 0 };
  return {
    low: costs[Math.floor(costs.length * 0.2)],
    high: costs[Math.min(costs.length - 1, Math.floor(costs.length * 0.8))],
    count: costs.length,
  };
}

export function categoryCounts(): Record<CategorySlug | "all", number> {
  const out: Record<CategorySlug | "all", number> = {
    all: items.length,
    "spend-expense": 0,
    "ap-automation": 0,
    "procurement-po": 0,
    "business-travel": 0,
    "saas-spend": 0,
  };
  for (const it of items) out[it.cat] = (out[it.cat] || 0) + 1;
  return out;
}
