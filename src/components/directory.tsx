import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  DEFAULT_INPUTS,
  categoryCounts,
  estimateMonthlyCost,
  items,
  safeExternalHref,
  spendCostRange,
  type CategorySlug,
  type SpendInputs,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatCurrency, formatUnitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import type { DiscoveredRepo } from "../worker/discovery";

const SEAT_STEPS = [10, 25, 50, 100, 250, 500];

export function DirectoryPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [inputs, setInputs] = useState<SpendInputs>(DEFAULT_INPUTS);
  const [cat, setCat] = useState<CategorySlug | "all">("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "priced" | "oss" | "quote">("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recommended" | "low" | "high" | "name" | "stars">("recommended");
  const [viewMode, setViewMode] = useState<"ledger" | "cards">("ledger");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [presetMsg, setPresetMsg] = useState("");
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit", { locale });
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const d = raw as { items?: DiscoveredRepo[] } | null;
        if (d?.items?.length) setDiscovered(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, [locale]);

  const counts = useMemo(() => categoryCounts(), []);
  const range = useMemo(() => spendCostRange({ ...inputs, mix: cat }), [inputs, cat]);

  const catLabel = (slug: CategorySlug) => {
    switch (slug) {
      case "spend-expense": return m.catExpense;
      case "ap-automation": return m.catAp;
      case "procurement-po": return m.catProcurement;
      case "business-travel": return m.catTravel;
      case "saas-spend": return m.catSaas;
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (priceFilter === "priced" && !(it.rate && it.model !== "oss")) return false;
      if (priceFilter === "oss" && it.model !== "oss") return false;
      if (priceFilter === "quote" && it.model !== "quote") return false;
      if (q) {
        const hay = `${it.name} ${it.desc} ${it.cat} ${it.license || ""} ${it.rate?.planName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const out = [...list];
    out.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "stars") return (b.stars || 0) - (a.stars || 0);
      if (sortBy === "low" || sortBy === "high") {
        const ca = estimateMonthlyCost(a, inputs);
        const cb = estimateMonthlyCost(b, inputs);
        if (ca === null && cb === null) return a.name.localeCompare(b.name);
        if (ca === null) return 1;
        if (cb === null) return -1;
        return sortBy === "low" ? ca - cb : cb - ca;
      }
      const rank = (x: typeof a) => (x.model !== "oss" && x.rate ? 0 : x.model === "oss" ? 1 : 2);
      return rank(a) - rank(b) || (b.stars || 0) - (a.stars || 0) || a.name.localeCompare(b.name);
    });
    return out;
  }, [cat, priceFilter, query, sortBy, inputs]);

  const visible = showAll || query.trim() || priceFilter !== "all" || cat !== "all" ? filtered : filtered.slice(0, 48);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      trackEvent("compare_added", { slug });
      return [...prev, slug];
    });
  }

  async function savePreset() {
    const label = `${inputs.users}u / ${inputs.invoices}inv / ${inputs.trips}tr`;
    try {
      const resp = await fetch("/api/presets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, users: inputs.users, invoices: inputs.invoices, trips: inputs.trips, cycle: inputs.cycle }),
      });
      if (resp.ok) {
        setPresetMsg(m.presetSaved);
        trackEvent("budget_saved", { users: inputs.users });
      } else {
        localStorage.setItem("sb_preset", JSON.stringify({ ...inputs, label }));
        setPresetMsg(m.presetsLocalHint);
      }
    } catch {
      localStorage.setItem("sb_preset", JSON.stringify({ ...inputs, label }));
      setPresetMsg(m.presetsLocalHint);
    }
    setTimeout(() => setPresetMsg(""), 3500);
  }

  const href = (p: string) => localizePath(p, locale);
  const sampleHref = `/api/export/workbook?mode=sample&users=${inputs.users}&invoices=${inputs.invoices}&trips=${inputs.trips}&cycle=${inputs.cycle}`;
  const compareHref = `${href("/compare")}?tools=${encodeURIComponent(compareSlugs.join(","))}&users=${inputs.users}&invoices=${inputs.invoices}&trips=${inputs.trips}&cycle=${inputs.cycle}`;

  return (
    <div className="sb-inner">
      <section className="sb-hero">
        <div>
          <div className="sb-eyebrow">
            <i className="ri-verified-badge-line" aria-hidden="true" />
            <span>{m.heroEyebrow.replace("{count}", String(items.length))}</span>
          </div>
          <h1>{m.heroTitle}</h1>
          <p className="sb-hero-sub">{m.heroSubtitle}</p>
        </div>

        <div className="sb-calc-card" role="region" aria-label={m.usersLabel}>
          <div className="sb-calc-top">
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--sb-ink-muted)" }}>{m.estRangeLabel}</div>
              <div className="sb-range-num">{range.count > 0 ? `${formatCurrency(range.low)} – ${formatCurrency(range.high)}` : "—"}</div>
            </div>
            <div className="sb-cycle-switch" role="group" aria-label={m.cycleLabel}>
              <button type="button" data-active={inputs.cycle === "annual" ? "true" : "false"} onClick={() => setInputs((p) => ({ ...p, cycle: "annual" }))}>{m.cycleAnnual}</button>
              <button type="button" data-active={inputs.cycle === "monthly" ? "true" : "false"} onClick={() => setInputs((p) => ({ ...p, cycle: "monthly" }))}>{m.cycleMonthly}</button>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--sb-ink-muted)", marginBottom: 4 }}>{m.usersLabel}</div>
            <div className="sb-seat-pills">
              <input type="number" aria-label={m.usersLabel} min={1} max={10000} value={inputs.users} onChange={(e) => setInputs((p) => ({ ...p, users: Math.max(1, Math.min(10000, Number(e.target.value) || 1)) }))} />
              {SEAT_STEPS.map((n) => (
                <button key={n} type="button" className="sb-pill" data-active={inputs.users === n ? "true" : "false"} onClick={() => setInputs((p) => ({ ...p, users: n }))}>{n}</button>
              ))}
            </div>
          </div>

          <div className="sb-mini-grid">
            <div>
              <label htmlFor="sb-inv">{m.invoicesLabel}</label>
              <input id="sb-inv" type="number" min={0} max={50000} value={inputs.invoices} onChange={(e) => setInputs((p) => ({ ...p, invoices: Math.max(0, Number(e.target.value) || 0) }))} />
            </div>
            <div>
              <label htmlFor="sb-trip">{m.tripsLabel}</label>
              <input id="sb-trip" type="number" min={0} max={5000} value={inputs.trips} onChange={(e) => setInputs((p) => ({ ...p, trips: Math.max(0, Number(e.target.value) || 0) }))} />
            </div>
          </div>

          <div className="sb-calc-actions">
            <a href={href("/export")} className="sb-btn-primary">
              <i className="ri-file-excel-2-line" aria-hidden="true" />
              <span>{m.workbookCta}</span>
            </a>
            <button type="button" className="sb-btn-secondary" onClick={savePreset}>
              <i className="ri-bookmark-line" aria-hidden="true" />
              <span>{presetMsg || m.savePreset}</span>
            </button>
            <a href={sampleHref} className="sb-btn-ghost" onClick={() => trackEvent("sample_download")}>{m.downloadSample}</a>
          </div>
        </div>
      </section>

      <div className="sb-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={cat === "all"} className="sb-tab" data-active={cat === "all" ? "true" : "false"} onClick={() => setCat("all")}>
          <span>{m.allCategories}</span><span className="sb-mono" style={{ fontSize: 12, color: "var(--sb-ink-muted)" }}>{counts.all}</span>
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.slug} type="button" role="tab" aria-selected={cat === c.slug} className="sb-tab" data-active={cat === c.slug ? "true" : "false"} onClick={() => setCat(c.slug)}>
            <span>{catLabel(c.slug)}</span><span className="sb-mono" style={{ fontSize: 12, color: "var(--sb-ink-muted)" }}>{counts[c.slug]}</span>
          </button>
        ))}
      </div>

      <div className="sb-toolbar">
        <div className="sb-search">
          <i className="ri-search-line" aria-hidden="true" />
          <input type="search" placeholder={m.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={m.searchPlaceholder} />
        </div>

        <div className="sb-toolbar-right">
          <div className="sb-select-wrap">
            <select aria-label={m.colModel} value={priceFilter} onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}>
              <option value="all">{m.filterAll}</option>
              <option value="priced">{m.filterPriced}</option>
              <option value="oss">{m.filterOss}</option>
              <option value="quote">{m.filterQuote}</option>
            </select>
            <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </div>
          <div className="sb-select-wrap">
            <select aria-label={m.sortRecommended} value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
              <option value="recommended">{m.sortRecommended}</option>
              <option value="low">{m.sortCostLow}</option>
              <option value="high">{m.sortCostHigh}</option>
              <option value="name">{m.sortName}</option>
              <option value="stars">{m.sortStars}</option>
            </select>
            <i className="ri-arrow-down-s-line" aria-hidden="true" />
          </div>
          <div className="sb-view-toggle" role="group">
            <button type="button" data-active={viewMode === "ledger" ? "true" : "false"} onClick={() => setViewMode("ledger")}>{m.viewLedger}</button>
            <button type="button" data-active={viewMode === "cards" ? "true" : "false"} onClick={() => setViewMode("cards")}>{m.viewCards}</button>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "var(--sb-ink-muted)", marginBottom: 12 }}>
        <span>{m.showingCount.replace("{shown}", String(filtered.length)).replace("{total}", String(items.length))}</span>
        {(query || priceFilter !== "all" || cat !== "all") && (
          <button type="button" className="sb-btn-ghost" onClick={() => { setQuery(""); setPriceFilter("all"); setCat("all"); }}>{m.resetFilters}</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="sb-panel" style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "var(--sb-ink-muted)" }}>{m.emptyResults}</p>
          <button type="button" className="sb-btn-secondary" onClick={() => { setQuery(""); setPriceFilter("all"); setCat("all"); }}>{m.resetFilters}</button>
        </div>
      ) : viewMode === "ledger" ? (
        <>
          <div className="sb-table-wrap">
            <table className="sb-table">
              <thead>
                <tr>
                  <th>{m.colPlatform}</th>
                  <th>{m.colCategory}</th>
                  <th>{m.colModel}</th>
                  <th>{m.tableUnitHeader}</th>
                  <th>{m.colRate}</th>
                  <th>{m.colEstMo}</th>
                  <th>{m.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((it) => {
                  const est = estimateMonthlyCost(it, inputs);
                  const r = it.rate;
                  const rateTxt = r ? (r.unit === "open_source" ? "$0" : formatCurrency(inputs.cycle === "annual" ? r.annualMonthly : r.monthlyRate)) : m.customQuoteShort;
                  return (
                    <tr key={it.slug}>
                      <td>
                        <div className="sb-vendor-cell">
                          <img src={`/media/items/logos/${it.slug}.png`} alt={`${it.name} logo`} className="sb-logo" width={30} height={30} loading="eager" />
                          <a href={href(`/tools/${it.slug}`)} className="sb-link">{it.name}</a>
                        </div>
                      </td>
                      <td>{catLabel(it.cat)}</td>
                      <td>
                        {it.model === "oss" ? <span className="sb-badge sb-badge-mint">{it.license || m.badgeOss}</span> : it.rate ? <span className="sb-badge sb-badge-mint">{m.badgeVerified}</span> : <span className="sb-badge sb-badge-amber">{m.badgeQuote}</span>}
                      </td>
                      <td>{r ? formatUnitLabel(r.unit, m) : "—"}</td>
                      <td className="sb-mono">{rateTxt}</td>
                      <td className="sb-mono" style={{ fontWeight: 700, color: "var(--sb-ink)" }}>{it.model === "oss" ? "$0" : est !== null ? formatCurrency(est) : "—"}</td>
                      <td>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                          <a href={href(`/tools/${it.slug}`)} className="sb-link">{m.viewDetails}</a>
                          <label style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--sb-ink-muted)", cursor: "pointer", whiteSpace: "nowrap" }}>
                            <input type="checkbox" style={{ accentColor: "var(--sb-accent)" }} checked={compareSlugs.includes(it.slug)} onChange={() => toggleCompare(it.slug)} />
                            {m.compareToggle}
                          </label>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!showAll && !query.trim() && priceFilter === "all" && cat === "all" && filtered.length > 48 && (
            <div style={{ textAlign: "center", marginTop: 18 }}>
              <button type="button" className="sb-btn-secondary" onClick={() => setShowAll(true)}>
                {locale === "zh" || locale === "zh-tw" ? `展开全部 ${filtered.length} 款平台` : `Show all ${filtered.length} platforms`}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="sb-card-grid">
          {visible.map((it) => {
            const est = estimateMonthlyCost(it, inputs);
            return (
              <article key={it.slug} className="sb-card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <img src={`/media/items/logos/${it.slug}.png`} alt={`${it.name} logo`} className="sb-logo" width={30} height={30} loading="eager" />
                    <a href={href(`/tools/${it.slug}`)} className="sb-link" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{it.name}</a>
                  </div>
                  <span className="sb-mono" style={{ fontWeight: 700, color: "var(--sb-ink)" }}>{it.model === "oss" ? m.freeShort : est !== null ? formatCurrency(est) : m.customQuoteShort}</span>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span className="sb-badge sb-badge-slate">{catLabel(it.cat)}</span>
                  {it.model === "oss" ? <span className="sb-badge sb-badge-mint">{it.license || m.badgeOss}</span> : it.rate ? <span className="sb-badge sb-badge-mint">{m.badgeVerified}</span> : <span className="sb-badge sb-badge-amber">{m.badgeQuote}</span>}
                </div>
                <p className="sb-card-desc">{it.desc}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                  <a href={href(`/tools/${it.slug}`)} className="sb-link">{m.viewDetails} →</a>
                  <a href={safeExternalHref(it.pricingUrl || it.url)} target="_blank" rel="nofollow noopener" style={{ fontSize: 12.5, color: "var(--sb-ink-muted)", textDecoration: "none" }}>{m.visitSite}</a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {discovered.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <h2 style={{ fontSize: 22, marginBottom: 4 }}>{m.ossDiscoveryHeading}</h2>
          <p style={{ margin: "0 0 14px", color: "var(--sb-ink-muted)", fontSize: 14 }}>{m.ossDiscoverySub}</p>
          <div className="sb-three-col">
            {discovered.map((repo) => (
              <a key={repo.slug} href={safeExternalHref(repo.githubUrl || repo.website)} target="_blank" rel="nofollow noopener" className="sb-oss-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ color: "var(--sb-ink)", fontSize: 14.5 }}>{repo.name}</strong>
                  <span className="sb-badge sb-badge-mint sb-mono">★ {repo.stars.toLocaleString("en-US")}</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--sb-ink-muted)", lineHeight: 1.45 }}>{repo.description}</span>
                <span style={{ fontSize: 12, color: "var(--sb-ink-muted)", marginTop: "auto" }}>{repo.license} · {repo.sourceUpdatedAt}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <div className="sb-disclaimer">{m.disclaimerShort}</div>

      {compareSlugs.length > 0 && (
        <div className="sb-compare-dock">
          <span>{m.compareSelected.replace("{count}", String(compareSlugs.length))}</span>
          <a href={compareHref} className="sb-btn-primary" style={{ height: 30, padding: "0 12px" }}>{m.compareOpen}</a>
        </div>
      )}
    </div>
  );
}
