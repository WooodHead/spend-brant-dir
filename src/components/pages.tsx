import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { DEFAULT_INPUTS, bySlug, estimateMonthlyCost, items, safeExternalHref, type SpendInputs } from "../lib/catalog";
import type { GuideDoc } from "../lib/guides";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { formatCurrency, formatTeamScale, formatUnitLabel } from "../lib/labels";

function parseInputs(sp?: { users?: string; invoices?: string; trips?: string; cycle?: string }): SpendInputs {
  const num = (v: string | undefined, fb: number) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.round(n) : fb; };
  return { users: Math.max(1, num(sp?.users, DEFAULT_INPUTS.users)), invoices: num(sp?.invoices, DEFAULT_INPUTS.invoices), trips: num(sp?.trips, DEFAULT_INPUTS.trips), cycle: sp?.cycle === "monthly" ? "monthly" : "annual" };
}

export function ComparePage({ locale, m, pairSlug, searchParams }: { locale: SiteLocale; m: Messages; pairSlug?: string; searchParams?: { tools?: string; users?: string; invoices?: string; trips?: string; cycle?: string } }) {
  const href = (p: string) => localizePath(p, locale);
  const inputs = parseInputs(searchParams);
  let selected: string[] = [];
  let title = m.comparePageTitle;
  if (pairSlug) {
    const f = COMPARE_PAIRS.find((p) => p.slug === pairSlug);
    if (f) { selected = [f.a, f.b]; title = f.title; }
  } else if (searchParams?.tools) {
    selected = searchParams.tools.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  }
  const chosen = selected.map((s) => bySlug.get(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="sb-inner">
      <section className="sb-page-hero">
        <a href={href("/")} className="sb-link" style={{ display: "inline-block", marginBottom: 10 }}>← {m.backToDir}</a>
        <h1>{title}</h1>
        <p>{m.comparePageSub}</p>
      </section>
      {chosen.length >= 2 ? (
        <div className="sb-table-wrap" style={{ marginBottom: 28 }}>
          <table className="sb-table">
            <thead><tr><th>Field</th>{chosen.map((it) => <th key={it.slug}>{it.name}</th>)}</tr></thead>
            <tbody>
              <tr><td><strong>{m.colCategory}</strong></td>{chosen.map((it) => <td key={it.slug}>{it.cat}</td>)}</tr>
              <tr><td><strong>{m.colModel}</strong></td>{chosen.map((it) => <td key={it.slug}>{it.model === "oss" ? it.license || "OSS" : it.rate ? m.badgeVerified : m.badgeQuote}</td>)}</tr>
              <tr><td><strong>{m.tableUnitHeader}</strong></td>{chosen.map((it) => <td key={it.slug}>{it.rate ? formatUnitLabel(it.rate.unit, m) : "—"}</td>)}</tr>
              <tr><td><strong>{m.colRate}</strong></td>{chosen.map((it) => <td key={it.slug} className="sb-mono">{it.rate ? (it.rate.unit === "open_source" ? "$0" : formatCurrency(inputs.cycle === "annual" ? it.rate.annualMonthly : it.rate.monthlyRate)) : m.customQuoteShort}</td>)}</tr>
              <tr><td><strong>{m.colEstMo}</strong></td>{chosen.map((it) => { const e = estimateMonthlyCost(it, inputs); return <td key={it.slug} className="sb-mono" style={{ fontWeight: 700 }}>{it.model === "oss" ? "$0" : e !== null ? formatCurrency(e) : "—"}</td>; })}</tr>
              <tr><td><strong>{m.officialPricing}</strong></td>{chosen.map((it) => <td key={it.slug}><a href={safeExternalHref(it.pricingUrl || it.url)} target="_blank" rel="nofollow noopener" className="sb-link">{m.visitSite} →</a></td>)}</tr>
            </tbody>
          </table>
        </div>
      ) : !pairSlug && <div className="sb-panel" style={{ marginBottom: 20 }}>{m.noComparePair}</div>}
      <div className="sb-three-col">
        {COMPARE_PAIRS.map((p) => (
          <a key={p.slug} href={href(`/compare/${p.slug}`)} className="sb-oss-card">
            <strong style={{ color: "var(--sb-ink)" }}>{p.title}</strong>
            <span style={{ fontSize: 13, color: "var(--sb-ink-muted)" }}>{p.summary}</span>
            <span className="sb-link" style={{ marginTop: "auto" }}>{m.openCompare} →</span>
          </a>
        ))}
      </div>
      <div className="sb-disclaimer">{m.disclaimerShort}</div>
    </div>
  );
}

export function BudgetPage({ locale, m, scenarioSlug }: { locale: SiteLocale; m: Messages; scenarioSlug?: string }) {
  const href = (p: string) => localizePath(p, locale);
  const active = scenarioSlug ? BUDGET_SCENARIOS.find((s) => s.slug === scenarioSlug) : null;
  const isZh = locale === "zh" || locale === "zh-tw";
  if (active) {
    const inp: SpendInputs = { users: active.users, invoices: active.invoices, trips: active.trips, cycle: active.cycle };
    const matched = items.filter((it) => it.rate && (active.category === "all" || it.cat === active.category)).map((it) => ({ it, est: estimateMonthlyCost(it, inp) ?? 0 })).sort((a, b) => a.est - b.est);
    return (
      <div className="sb-inner">
        <section className="sb-page-hero">
          <a href={href("/budget")} className="sb-link" style={{ display: "inline-block", marginBottom: 10 }}>← {m.budgetPageTitle}</a>
          <h1>{isZh ? active.titleZh : active.titleEn}</h1>
          <p>{formatTeamScale(active.users, active.invoices, active.trips, locale)} · {active.cycle}</p>
        </section>
        <div className="sb-table-wrap">
          <table className="sb-table">
            <thead><tr><th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.tableUnitHeader}</th><th>{m.colEstMo}</th><th>{m.perYearShort}</th></tr></thead>
            <tbody>
              {matched.map(({ it, est }) => (
                <tr key={it.slug}>
                  <td><a href={href(`/tools/${it.slug}`)} className="sb-link">{it.name}</a></td>
                  <td>{it.cat}</td>
                  <td>{it.rate ? formatUnitLabel(it.rate.unit, m) : "—"}</td>
                  <td className="sb-mono" style={{ fontWeight: 600 }}>{formatCurrency(est)}</td>
                  <td className="sb-mono">{formatCurrency(est * 12)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 18 }}>
          <a href={`/api/export/workbook?mode=sample&users=${active.users}&invoices=${active.invoices}&trips=${active.trips}&cycle=${active.cycle}`} className="sb-btn-secondary">{m.downloadSample}</a>
        </div>
        <div className="sb-disclaimer">{m.disclaimerShort}</div>
      </div>
    );
  }
  return (
    <div className="sb-inner">
      <section className="sb-page-hero"><h1>{m.budgetPageTitle}</h1><p>{m.budgetPageSub}</p></section>
      <div className="sb-three-col">
        {BUDGET_SCENARIOS.map((sc) => (
          <a key={sc.slug} href={href(`/budget/${sc.slug}`)} className="sb-oss-card">
            <strong style={{ color: "var(--sb-ink)" }}>{isZh ? sc.titleZh : sc.titleEn}</strong>
            <span style={{ fontSize: 13, color: "var(--sb-ink-muted)" }}>{formatTeamScale(sc.users, sc.invoices, sc.trips, locale)}</span>
            <span className="sb-link" style={{ marginTop: "auto" }}>{m.openScenario} →</span>
          </a>
        ))}
      </div>
      <div className="sb-disclaimer">{m.disclaimerShort}</div>
    </div>
  );
}

export function GuidesPage({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const href = (p: string) => localizePath(p, locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <div className="sb-inner">
      <section className="sb-page-hero">
        <h1>{m.guidesPageTitle}</h1><p>{m.guidesPageSub}</p>
        <p style={{ marginTop: 8, fontSize: 13 }}>{m.guidesBilingualNotice}</p>
      </section>
      <div className="sb-two-col">
        {GUIDES.map((g) => (
          <a key={g.slug} href={href(`/guides/${g.slug}`)} className="sb-panel" style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 10 }}>
            <span className="sb-badge sb-badge-mint" style={{ width: "fit-content" }}>{g.publishedDate}</span>
            <h2 style={{ fontSize: 21 }}>{isZh ? g.titleZh : g.titleEn}</h2>
            <p style={{ margin: 0, color: "var(--sb-ink-muted)", fontSize: 14 }}>{isZh ? g.summaryZh : g.summaryEn}</p>
            <span className="sb-link" style={{ marginTop: "auto" }}>{m.readGuide} →</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function GuideDetailPage({ locale, m, initialDoc }: { locale: SiteLocale; m: Messages; slug: string; initialDoc: GuideDoc | null }) {
  const href = (p: string) => localizePath(p, locale);
  if (!initialDoc) return <div className="sb-inner"><div className="sb-panel"><a href={href("/guides")} className="sb-link">← {m.guidesPageTitle}</a></div></div>;
  return (
    <div className="sb-inner">
      <article className="sb-guide-body">
        <section className="sb-page-hero">
          <a href={href("/guides")} className="sb-link" style={{ display: "inline-block", marginBottom: 10 }}>← {m.guidesPageTitle}</a>
          <h1>{initialDoc.title}</h1>
          {initialDoc.subtitle && <p>{initialDoc.subtitle}</p>}
          <p style={{ marginTop: 8, fontSize: 13 }}>{initialDoc.publishedDate}</p>
        </section>
        {initialDoc.disclaimer && <div className="sb-disclaimer" style={{ marginTop: 0, marginBottom: 20 }}>{initialDoc.disclaimer}</div>}
        {initialDoc.sections.map((sec, idx) => (
          <section key={idx}>
            <h2>{sec.heading}</h2>
            {sec.paragraphs?.map((p, pi) => <p key={pi}>{p}</p>)}
            {sec.bullets && <ul>{sec.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>}
            {sec.table && (
              <div className="sb-table-wrap" style={{ margin: "16px 0" }}>
                <table className="sb-table">
                  <thead><tr>{sec.table.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
                  <tbody>{sec.table.rows.map((row, ri) => <tr key={ri}>{row.map((c, ci) => <td key={ci}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
        ))}
        {initialDoc.faqs && initialDoc.faqs.length > 0 && (
          <section style={{ marginTop: 30 }}>
            <h2>{m.faqHeading}</h2>
            {initialDoc.faqs.map((fq, fi) => <div key={fi} className="sb-faq"><h3>{fq.q}</h3><p>{fq.a}</p></div>)}
          </section>
        )}
        {initialDoc.sources && initialDoc.sources.length > 0 && (
          <section style={{ marginTop: 28 }}>
            <h2>{m.sourcesHeading}</h2>
            <ul>{initialDoc.sources.map((src, si) => <li key={si}><a href={safeExternalHref(src.url)} target="_blank" rel="nofollow noopener" className="sb-link">{src.label}</a></li>)}</ul>
          </section>
        )}
      </article>
    </div>
  );
}

export function ToolDetailPage({ locale, m, slug }: { locale: SiteLocale; m: Messages; slug: string }) {
  const href = (p: string) => localizePath(p, locale);
  const it = bySlug.get(slug);
  if (!it) return <div className="sb-inner"><div className="sb-panel"><a href={href("/")} className="sb-link">← {m.backToDir}</a></div></div>;
  const related = items.filter((x) => x.cat === it.cat && x.slug !== it.slug).slice(0, 6);
  const est = estimateMonthlyCost(it, DEFAULT_INPUTS);
  return (
    <div className="sb-inner">
      <section className="sb-page-hero">
        <a href={href("/")} className="sb-link" style={{ display: "inline-block", marginBottom: 12 }}>← {m.backToDir}</a>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
          <img src={`/media/items/logos/${it.slug}.png`} alt={`${it.name} logo`} className="sb-logo" style={{ width: 46, height: 46 }} />
          <div>
            <h1>{it.name}</h1>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <span className="sb-badge sb-badge-slate">{it.cat}</span>
              {it.model === "oss" ? <span className="sb-badge sb-badge-mint">{it.license || m.badgeOss}</span> : it.rate ? <span className="sb-badge sb-badge-mint">{m.badgeVerified}</span> : <span className="sb-badge sb-badge-amber">{m.badgeQuote}</span>}
            </div>
          </div>
        </div>
        <p>{it.desc}</p>
      </section>
      <div className="sb-two-col" style={{ marginBottom: 28 }}>
        <div className="sb-panel"><img src={`/media/items/previews/${it.slug}.jpg`} alt={`${it.name} homepage`} className="sb-preview-img" width={640} height={380} /></div>
        <div className="sb-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ fontSize: 20 }}>{m.detailHighlights}</h2>
          {it.model === "oss" ? (
            <>
              <div className="sb-range-num">$0 / mo</div>
              <p style={{ margin: 0, color: "var(--sb-ink-muted)" }}>{m.detailOssNote}</p>
              <div style={{ fontSize: 13.5 }}><strong>{m.toolLicenseLabel}:</strong> {it.license || "OSS"} · <strong>{m.toolStarsLabel}:</strong> {(it.stars || 0).toLocaleString("en-US")}</div>
            </>
          ) : it.rate ? (
            <>
              <div className="sb-range-num">{formatCurrency(it.rate.annualMonthly)} <span style={{ fontSize: 13.5, fontWeight: 400, color: "var(--sb-ink-muted)" }}>{formatUnitLabel(it.rate.unit, m)}</span></div>
              <p style={{ margin: 0, fontSize: 14, color: "var(--sb-ink-muted)" }}><strong>{it.rate.planName}:</strong> {it.rate.note}</p>
              {est !== null && <p style={{ margin: 0, fontSize: 13 }}>{m.toolEstimateNote.replace("{scale}", formatTeamScale(DEFAULT_INPUTS.users, DEFAULT_INPUTS.invoices, DEFAULT_INPUTS.trips, locale)).replace("{cycle}", m.cycleAnnual)} <strong className="sb-mono">{formatCurrency(est)}{m.perMonthShort}</strong></p>}
              <div style={{ fontSize: 12.5, color: "var(--sb-ink-muted)" }}>{m.toolVerifiedLabel}: {it.rate.verifiedDate}</div>
            </>
          ) : <p style={{ margin: 0, color: "var(--sb-ink-muted)" }}>{m.detailNoRate}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto", paddingTop: 8 }}>
            <a href={safeExternalHref(it.pricingUrl || it.url)} target="_blank" rel="nofollow noopener" className="sb-btn-primary">{it.rate ? m.officialPricing : m.visitSite}</a>
            <a href={href(`/submit?slug=${encodeURIComponent(it.slug)}`)} className="sb-btn-secondary">{m.detailClaimCta}</a>
          </div>
        </div>
      </div>
      <h2 style={{ fontSize: 20, marginBottom: 12 }}>{m.toolRelatedTitle}</h2>
      <div className="sb-three-col">{related.map((r) => <a key={r.slug} href={href(`/tools/${r.slug}`)} className="sb-oss-card"><strong style={{ color: "var(--sb-ink)" }}>{r.name}</strong><span style={{ fontSize: 13, color: "var(--sb-ink-muted)" }}>{r.desc.slice(0, 92)}</span></a>)}</div>
      <div className="sb-disclaimer">{m.disclaimerShort}</div>
    </div>
  );
}
