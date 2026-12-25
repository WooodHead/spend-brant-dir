import type { RateUnit } from "./catalog";
import type { Messages } from "./i18n/en";

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount < 10) return `$${amount.toFixed(2)}`;
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatUnitLabel(unit: RateUnit, m: Messages): string {
  switch (unit) {
    case "per_user": return m.unitPerUser;
    case "per_invoice": return m.unitPerInvoice;
    case "per_trip": return m.unitPerTrip;
    case "flat_tier": return m.unitFlatTier;
    case "open_source": return m.unitOpenSource;
  }
}

export function formatTeamScale(users: number, invoices: number, trips: number, locale: string): string {
  if (locale === "zh") return `${users} 名员工 · ${invoices} 张月度账单 · ${trips} 次月差旅`;
  if (locale === "zh-tw") return `${users} 名員工 · ${invoices} 張月度帳單 · ${trips} 次月差旅`;
  return `${users} ${users === 1 ? "user" : "users"} · ${invoices} invoices/mo · ${trips} trips/mo`;
}
