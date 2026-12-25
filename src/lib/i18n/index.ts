import { useEffect, useState } from "react";
import type { SiteLocale } from "../i18n-prefix-seo";
import { en, type Messages } from "./en";
import { zh } from "./zh";

const cache: Partial<Record<SiteLocale, Messages>> = { en, zh };
const loaders: Partial<Record<SiteLocale, () => Promise<Messages>>> = {
  "zh-tw": () => import("./locales/zh-tw").then((m) => m.zhTw),
  es: () => import("./locales/es").then((m) => m.es),
  de: () => import("./locales/de").then((m) => m.de),
  fr: () => import("./locales/fr").then((m) => m.fr),
  ja: () => import("./locales/ja").then((m) => m.ja),
  ko: () => import("./locales/ko").then((m) => m.ko),
  pt: () => import("./locales/pt").then((m) => m.pt),
  it: () => import("./locales/it").then((m) => m.it),
  nl: () => import("./locales/nl").then((m) => m.nl),
  ru: () => import("./locales/ru").then((m) => m.ru),
  pl: () => import("./locales/pl").then((m) => m.pl),
  tr: () => import("./locales/tr").then((m) => m.tr),
  vi: () => import("./locales/vi").then((m) => m.vi),
  id: () => import("./locales/id").then((m) => m.id),
};

export function getSyncMessages(locale: SiteLocale): Messages {
  return cache[locale] || en;
}

export async function loadMessages(locale: SiteLocale): Promise<Messages> {
  if (cache[locale]) return cache[locale]!;
  const fn = loaders[locale];
  if (!fn) return en;
  const loaded = await fn();
  cache[locale] = loaded;
  return loaded;
}

export function useMessages(locale: SiteLocale): Messages {
  const [m, setM] = useState<Messages>(() => getSyncMessages(locale));
  useEffect(() => {
    let alive = true;
    const sync = cache[locale];
    if (sync) { setM(sync); return; }
    loadMessages(locale).then((l) => { if (alive) setM(l); });
    return () => { alive = false; };
  }, [locale]);
  return m;
}
