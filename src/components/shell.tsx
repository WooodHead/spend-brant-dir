import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LOCALE_DESCRIPTORS,
  SUPPORTED_LOCALES,
  localizePath,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";

export function SiteShell({
  locale,
  barePath,
  searchStr = "",
  m,
  children,
}: {
  locale: SiteLocale;
  barePath: string;
  searchStr?: string;
  m: Messages;
  children: ReactNode;
}) {
  const [langOpen, setLangOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mobWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const target = e.target as Node;
      if (wrapRef.current?.contains(target) || mobWrapRef.current?.contains(target)) return;
      setLangOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const desc = LOCALE_DESCRIPTORS[locale] || LOCALE_DESCRIPTORS.en;
  const href = (p: string) => localizePath(p, locale);
  const navItems = [
    { path: "/", label: m.navDirectory, icon: "ri-table-2", active: barePath === "/" || barePath.startsWith("/tools/") },
    { path: "/compare", label: m.navCompare, icon: "ri-scales-3-line", active: barePath.startsWith("/compare") },
    { path: "/budget", label: m.navBudget, icon: "ri-calculator-line", active: barePath.startsWith("/budget") },
    { path: "/guides", label: m.navGuides, icon: "ri-book-open-line", active: barePath.startsWith("/guides") },
    { path: "/pricing", label: m.navPricing, icon: "ri-price-tag-3-line", active: barePath === "/pricing" || barePath === "/export" },
    { path: "/submit", label: m.navSubmit, icon: "ri-add-circle-line", active: barePath === "/submit" },
  ];

  const langMenu = langOpen && (
    <div className="sb-lang-menu" role="menu">
      {SUPPORTED_LOCALES.map((loc) => (
        <a
          key={loc}
          href={`${localizePath(barePath, loc)}${searchStr}`}
          role="menuitem"
          className="sb-lang-item"
          data-active={loc === locale ? "true" : "false"}
          onClick={() => setLangOpen(false)}
        >
          {LOCALE_DESCRIPTORS[loc].nativeLabel}
        </a>
      ))}
    </div>
  );

  return (
    <div className="sb-layout">
      <aside className="sb-rail" aria-label="Sidebar Navigation">
        <a href={href("/")} className="sb-brand">
          <span className="sb-monogram" aria-hidden="true">SB</span>
          <span className="sb-brand-name">SpendBrant</span>
        </a>

        <nav className="sb-rail-nav" aria-label="Primary">
          {navItems.map((it) => (
            <a
              key={it.path}
              href={href(it.path)}
              className="sb-rail-link"
              data-active={it.active ? "true" : "false"}
            >
              <i className={it.icon} aria-hidden="true" />
              <span>{it.label}</span>
            </a>
          ))}
        </nav>

        <div className="sb-rail-foot">
          <div className="sb-lang-wrap" ref={wrapRef}>
            <button
              type="button"
              className="sb-lang-btn"
              aria-expanded={langOpen}
              aria-label={m.langLabel}
              onClick={() => setLangOpen((v) => !v)}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <i className="ri-global-line" aria-hidden="true" />
                {desc.nativeLabel}
              </span>
              <i className="ri-arrow-up-s-line" aria-hidden="true" />
            </button>
            {langMenu}
          </div>
          <a href={href("/account")} className="sb-rail-account">
            <i className="ri-user-line" aria-hidden="true" />
            <span>{m.navAccount}</span>
          </a>
        </div>
      </aside>

      <div className="sb-main">
        <header className="sb-mobile-top">
          <div className="sb-mobile-bar">
            <a href={href("/")} className="sb-brand" style={{ padding: 0 }}>
              <span className="sb-monogram" aria-hidden="true">SB</span>
              <span className="sb-brand-name">SpendBrant</span>
            </a>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div className="sb-lang-wrap" ref={mobWrapRef}>
                <button
                  type="button"
                  className="sb-lang-btn"
                  style={{ height: 32, padding: "0 8px", width: "auto" }}
                  aria-expanded={langOpen}
                  aria-label={m.langLabel}
                  onClick={() => setLangOpen((v) => !v)}
                >
                  <i className="ri-global-line" aria-hidden="true" />
                  <span>{desc.shortLabel}</span>
                </button>
                {langMenu}
              </div>
              <a href={href("/account")} className="sb-rail-account" style={{ height: 32, padding: "0 10px" }} aria-label={m.navAccount}>
                <i className="ri-user-line" aria-hidden="true" />
              </a>
            </div>
          </div>
          <nav className="sb-mobile-nav" aria-label="Mobile Navigation">
            {navItems.map((it) => (
              <a key={it.path} href={href(it.path)} data-active={it.active ? "true" : "false"}>
                {it.label}
              </a>
            ))}
          </nav>
        </header>

        <main style={{ flex: 1 }}>{children}</main>

        <footer className="sb-footer">
          <div className="sb-footer-inner">
            <div className="sb-footer-links">
              <a href={href("/compare")}>{m.navCompare}</a>
              <a href={href("/budget")}>{m.navBudget}</a>
              <a href={href("/guides")}>{m.navGuides}</a>
              <a href={href("/pricing")}>{m.navPricing}</a>
              <a href={href("/submit")}>{m.navSubmit}</a>
              <a href={href("/privacy")}>{m.footerPrivacy}</a>
              <a href={href("/terms")}>{m.footerTerms}</a>
              <a href={href("/refund")}>{m.footerRefund}</a>
              <a href={href("/media-credits")}>{m.footerCredits}</a>
            </div>
            <p style={{ margin: 0 }}>{m.disclaimerShort}</p>
            <div className="sb-footer-locales" aria-label={m.langLabel}>
              {SUPPORTED_LOCALES.map((loc) => (
                <a key={loc} href={`${localizePath(barePath, loc)}${searchStr}`}>
                  {LOCALE_DESCRIPTORS[loc].nativeLabel}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
