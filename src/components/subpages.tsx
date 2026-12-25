import { useEffect, useState, type FormEvent } from "react";
import { CATEGORIES, DEFAULT_INPUTS, type CategorySlug } from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { buildWindseedGoogleLoginUrl, createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";

const PRODUCT_ID = "spend-brant-dir";
const PROD_ORIGIN = "https://spendbrant.windseed.app";
const WINDSEED_ORIGIN = "https://windseed.app";
export const useSpendBrantAccount = createWindseedAccountHook(PRODUCT_ID, PROD_ORIGIN);

interface SavedPreset { id: string; label: string; users: number; invoices: number; trips: number; cycle: string; createdAt: string; }

async function startCheckout(planSlug: "pro" | "featured", setErr: (msg: string) => void) {
  trackEvent("checkout_started", { planSlug });
  try {
    const resp = await fetch("/api/account/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planSlug, source: "pricing_page" }) });
    const data = (await resp.json().catch(() => null)) as { checkoutUrl?: string; url?: string; error?: string } | null;
    const url = data?.checkoutUrl || data?.url;
    if (resp.ok && url) { window.location.href = url; return; }
    if (resp.status === 401) { window.location.href = buildWindseedGoogleLoginUrl(PRODUCT_ID, WINDSEED_ORIGIN, PROD_ORIGIN, window.location.href); return; }
    setErr(data?.error || "Unable to open checkout. Please try again.");
  } catch { setErr("Network error. Please try again."); }
}

export function PricingPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [err, setErr] = useState("");
  useEffect(() => { trackEvent("pricing_view", { locale }); }, [locale]);
  return (
    <div className="sb-inner">
      <section className="sb-page-hero"><h1>{m.pricingPageTitle}</h1><p>{m.pricingPageSub}</p></section>
      {err && <div className="sb-disclaimer" style={{ marginTop: 0, marginBottom: 16, background: "var(--sb-amber-tint)", color: "var(--sb-amber-ink)" }}>{err}</div>}
      <div className="sb-two-col">
        <div className="sb-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span className="sb-badge sb-badge-mint" style={{ width: "fit-content" }}>{m.proHighlight}</span>
          <h2 style={{ fontSize: 24 }}>{m.proTitle}</h2>
          <div className="sb-range-num">{m.proPrice} <span style={{ fontSize: 13.5, color: "var(--sb-ink-muted)", fontWeight: 400 }}>{m.proOnce}</span></div>
          <p style={{ margin: 0, color: "var(--sb-ink-muted)" }}>{m.proDesc}</p>
          <ul style={{ margin: "4px 0 8px", paddingLeft: 20, lineHeight: 1.65 }}><li>{m.proBullet1}</li><li>{m.proBullet2}</li><li>{m.proBullet3}</li><li>{m.proBullet4}</li></ul>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
            <button type="button" className="sb-btn-primary" onClick={() => startCheckout("pro", setErr)}>{m.proBuyBtn}</button>
            <a href="/api/export/workbook?mode=sample" className="sb-btn-secondary">{m.downloadSample}</a>
          </div>
        </div>
        <div className="sb-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span className="sb-badge sb-badge-amber" style={{ width: "fit-content" }}>{m.featuredHighlight}</span>
          <h2 style={{ fontSize: 24 }}>{m.featuredTitle}</h2>
          <div className="sb-range-num">{m.featuredPrice} <span style={{ fontSize: 13.5, color: "var(--sb-ink-muted)", fontWeight: 400 }}>{m.featuredOnce}</span></div>
          <p style={{ margin: 0, color: "var(--sb-ink-muted)" }}>{m.featuredDesc}</p>
          <ul style={{ margin: "4px 0 8px", paddingLeft: 20, lineHeight: 1.65 }}><li>{m.featuredBullet1}</li><li>{m.featuredBullet2}</li><li>{m.featuredBullet3}</li><li>{m.featuredBullet4}</li></ul>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
            <button type="button" className="sb-btn-primary" onClick={() => startCheckout("featured", setErr)}>{m.featuredBuyBtn}</button>
            <a href={localizePath("/submit", locale)} className="sb-btn-secondary">{m.navSubmit}</a>
          </div>
        </div>
      </div>
      <div className="sb-disclaimer">{m.disclaimerShort}</div>
    </div>
  );
}

export function ExportPage({ m }: { locale: SiteLocale; m: Messages }) {
  const [users, setUsers] = useState(DEFAULT_INPUTS.users);
  const [invoices, setInvoices] = useState(DEFAULT_INPUTS.invoices);
  const [trips, setTrips] = useState(DEFAULT_INPUTS.trips);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [err, setErr] = useState("");
  const { account } = useSpendBrantAccount();
  const done = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("checkout") === "done";
  const qs = `users=${users}&invoices=${invoices}&trips=${trips}&cycle=${cycle}`;
  return (
    <div className="sb-inner">
      <section className="sb-page-hero"><h1>{m.exportPageTitle}</h1><p>{m.exportPageSub}</p></section>
      {done && <div className="sb-panel" style={{ marginBottom: 16, background: "var(--sb-mint-tint)", color: "var(--sb-mint-ink)" }}>{m.checkoutDoneBanner}</div>}
      {err && <div className="sb-disclaimer" style={{ marginTop: 0, marginBottom: 16, color: "var(--sb-amber-ink)" }}>{err}</div>}
      <div className="sb-panel" style={{ maxWidth: 640 }}>
        <div className="sb-two-col">
          <div className="sb-field"><label htmlFor="ex-u">{m.usersLabel}</label><input id="ex-u" type="number" min={1} max={10000} value={users} onChange={(e) => setUsers(Math.max(1, Number(e.target.value) || 1))} /></div>
          <div className="sb-field"><label htmlFor="ex-i">{m.invoicesLabel}</label><input id="ex-i" type="number" min={0} max={50000} value={invoices} onChange={(e) => setInvoices(Math.max(0, Number(e.target.value) || 0))} /></div>
          <div className="sb-field"><label htmlFor="ex-t">{m.tripsLabel}</label><input id="ex-t" type="number" min={0} max={5000} value={trips} onChange={(e) => setTrips(Math.max(0, Number(e.target.value) || 0))} /></div>
          <div className="sb-field">
            <label htmlFor="ex-c">{m.cycleLabel}</label>
            <div className="sb-select-wrap" style={{ width: "100%" }}>
              <select id="ex-c" style={{ width: "100%" }} value={cycle} onChange={(e) => setCycle(e.target.value as "annual" | "monthly")}>
                <option value="annual">{m.cycleAnnual}</option><option value="monthly">{m.cycleMonthly}</option>
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </div>
          </div>
        </div>
        <p style={{ fontSize: 13, color: "var(--sb-ink-muted)", marginBottom: 14 }}>{account.active ? m.accountProActive : m.signInRequiredExport}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {account.active ? <a href={`/api/export/workbook?mode=pro&${qs}`} className="sb-btn-primary" onClick={() => trackEvent("export_download")}>{m.proTitle} (Excel)</a> : <button type="button" className="sb-btn-primary" onClick={() => startCheckout("pro", setErr)}>{m.proBuyBtn}</button>}
          <a href={`/api/export/workbook?mode=sample&${qs}`} className="sb-btn-secondary" onClick={() => trackEvent("sample_download")}>{m.downloadSample}</a>
        </div>
      </div>
      <div className="sb-disclaimer">{m.disclaimerShort}</div>
    </div>
  );
}

export function SubmitPage({ m }: { locale: SiteLocale; m: Messages }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [cat, setCat] = useState<CategorySlug>("spend-expense");
  const [pricingModel, setPricingModel] = useState<"commercial" | "freemium" | "oss" | "quote">("commercial");
  const [startingPrice, setStartingPrice] = useState("");
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [tier, setTier] = useState<"free" | "featured">("free");
  const [msg, setMsg] = useState("");
  const [isErr, setIsErr] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault(); setMsg(""); setIsErr(false);
    try {
      const resp = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ toolName: name, website, category: cat, pricingModel, startingPrice, contactEmail: email, summary, tier }) });
      const data = (await resp.json().catch(() => null)) as { ok?: boolean; id?: string } | null;
      if (resp.ok && data?.id) { setMsg(m.submitSuccess.replace("{id}", data.id)); trackEvent("vendor_submitted", { tier }); setName(""); setWebsite(""); setStartingPrice(""); setSummary(""); }
      else { setIsErr(true); setMsg(m.submitError); }
    } catch { setIsErr(true); setMsg(m.submitError); }
  }

  return (
    <div className="sb-inner">
      <section className="sb-page-hero"><h1>{m.submitPageTitle}</h1><p>{m.submitPageSub}</p></section>
      <form className="sb-panel" style={{ maxWidth: 640 }} onSubmit={onSubmit}>
        <div className="sb-field"><label htmlFor="s-name">{m.submitName}</label><input id="s-name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="sb-field"><label htmlFor="s-web">{m.submitWebsite}</label><input id="s-web" required type="url" placeholder="https://yourplatform.com" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        <div className="sb-two-col">
          <div className="sb-field">
            <label htmlFor="s-cat">{m.submitCategory}</label>
            <div className="sb-select-wrap" style={{ width: "100%" }}>
              <select id="s-cat" style={{ width: "100%" }} value={cat} onChange={(e) => setCat(e.target.value as CategorySlug)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.en}</option>)}
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </div>
          </div>
          <div className="sb-field">
            <label htmlFor="s-mod">{m.submitPricingModel}</label>
            <div className="sb-select-wrap" style={{ width: "100%" }}>
              <select id="s-mod" style={{ width: "100%" }} value={pricingModel} onChange={(e) => setPricingModel(e.target.value as typeof pricingModel)}>
                <option value="commercial">Commercial</option><option value="freemium">Freemium</option><option value="oss">Open Source</option><option value="quote">Custom Quote</option>
              </select>
              <i className="ri-arrow-down-s-line" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="sb-two-col">
          <div className="sb-field"><label htmlFor="s-p">{m.submitStartingPrice}</label><input id="s-p" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} placeholder="$15/user/mo" /></div>
          <div className="sb-field"><label htmlFor="s-e">{m.submitEmail}</label><input id="s-e" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        </div>
        <div className="sb-field"><label htmlFor="s-sum">{m.submitSummary}</label><textarea id="s-sum" required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
        <div className="sb-field">
          <label htmlFor="s-tier">{m.featuredTitle}</label>
          <div className="sb-select-wrap" style={{ width: "100%" }}>
            <select id="s-tier" style={{ width: "100%" }} value={tier} onChange={(e) => setTier(e.target.value as "free" | "featured")}>
              <option value="free">{m.submitTierFree}</option><option value="featured">{m.submitTierFeatured}</option>
            </select>
            <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </div>
        </div>
        <button type="submit" className="sb-btn-primary">{m.submitBtn}</button>
        {msg && <p style={{ marginTop: 12, color: isErr ? "var(--sb-amber-ink)" : "var(--sb-mint-ink)", fontWeight: 600 }}>{msg}</p>}
      </form>
    </div>
  );
}

export function AccountPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const { account, refresh } = useSpendBrantAccount();
  const [presets, setPresets] = useState<SavedPreset[]>([]);
  useEffect(() => {
    if (account.loading || !account.loggedIn) { setPresets([]); return; }
    fetch("/api/presets").then((r) => (r.ok ? r.json() : { presets: [] })).then((raw) => setPresets((raw as { presets?: SavedPreset[] }).presets || [])).catch(() => {});
  }, [account.loading, account.loggedIn]);

  async function signOut() { await fetch("/api/account/logout", { method: "POST" }); await refresh(); }
  return (
    <div className="sb-inner">
      <section className="sb-page-hero"><h1>{m.accountTitle}</h1><p>{account.loggedIn ? account.email || m.accountProActive : m.accountSignedOut}</p></section>
      <div className="sb-panel" style={{ maxWidth: 640, marginBottom: 20 }}>
        {!account.loggedIn ? (
          <a href={buildWindseedGoogleLoginUrl(PRODUCT_ID, WINDSEED_ORIGIN, PROD_ORIGIN, `${PROD_ORIGIN}${localizePath("/account", locale)}`)} className="sb-btn-primary">{m.accountSignIn}</a>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div><strong>{account.email}</strong><div style={{ fontSize: 13, color: "var(--sb-ink-muted)" }}>{account.active ? m.accountProActive : m.accountProMissing}</div></div>
            <button type="button" className="sb-btn-secondary" onClick={signOut}>{m.accountSignOut}</button>
          </div>
        )}
      </div>
      <div className="sb-panel" style={{ maxWidth: 640 }}>
        <h2 style={{ fontSize: 19, marginBottom: 10 }}>{m.savedPresetsHeading}</h2>
        {presets.length === 0 ? <p style={{ margin: 0, color: "var(--sb-ink-muted)" }}>{m.noPresetsYet}</p> : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>{presets.map((p) => <li key={p.id}><strong>{p.label}</strong> — {p.users} users, {p.invoices} inv/mo, {p.trips} trips/mo ({p.cycle})</li>)}</ul>
        )}
      </div>
    </div>
  );
}

export function LegalPage({ m, kind }: { locale: SiteLocale; m: Messages; kind: "privacy" | "terms" | "refund" | "media-credits" }) {
  const titles = { privacy: m.privacyTitle, terms: m.termsTitle, refund: m.refundTitle, "media-credits": m.creditsTitle };
  const body: Record<typeof kind, string[]> = {
    privacy: ["SpendBrant stores only data required for Google sign-in, saved team presets, vendor submissions, and aggregate human traffic counts.", "Payments are processed directly by Dodo Payments via Windseed. SpendBrant never handles or stores full card details."],
    terms: [m.disclaimerShort, "Published rate cards reflect official public USD pricing checked on 2026-12-25. Vendors may change pricing without notice."],
    refund: ["If a downloaded Excel workbook is corrupted or inaccessible, contact support within 14 days for replacement or refund review.", "Priority vendor review covers manual editorial verification of submitted pricing and official links."],
    "media-credits": ["Logos and homepage preview thumbnails are fetched from each vendor's public site or verified GitHub repository for factual identification.", "All trademarks belong to their respective owners."],
  };
  return <div className="sb-inner"><section className="sb-page-hero"><h1>{titles[kind]}</h1></section><div className="sb-panel" style={{ maxWidth: 740 }}>{body[kind].map((p, i) => <p key={i} style={{ lineHeight: 1.7 }}>{p}</p>)}</div></div>;
}
