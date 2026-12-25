import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { getSyncMessages } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";

export function MissingPage({ locale = "en", m }: { locale?: SiteLocale; m?: Messages }) {
  const msg = m || getSyncMessages(locale);
  const home = locale === "en" ? "/" : `/${locale}`;
  return (
    <div className="sb-inner" style={{ paddingTop: 64, paddingBottom: 64 }}>
      <div className="sb-panel" style={{ maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
        <h1 style={{ fontSize: 32, marginBottom: 10 }}>404</h1>
        <p style={{ color: "var(--sb-ink-muted)", marginBottom: 20 }}>
          {locale === "zh" || locale === "zh-tw"
            ? "未找到该页面，请返回目录浏览已核验平台。"
            : "This page could not be found. Return to the directory to browse verified platforms."}
        </p>
        <a href={home} className="sb-btn-primary">{msg.backToDir}</a>
      </div>
    </div>
  );
}
