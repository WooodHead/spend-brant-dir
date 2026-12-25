import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "remixicon/fonts/remixicon.css";
import siteCss from "../styles/site.css?url";

import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { LOCALE_DESCRIPTORS } from "../lib/i18n-prefix-seo";
import { CLARITY_ID, GA4_ID } from "../lib/telemetry";
import type { RouterContext } from "../router";

export const Route = createRootRouteWithContext<RouterContext>()({
  head: ({ matches }) => {
    const first = matches[0] as { context?: { getLocale?: () => keyof typeof LOCALE_DESCRIPTORS } } | undefined;
    const locale = first?.context?.getLocale?.() || "en";
    const desc = LOCALE_DESCRIPTORS[locale] || LOCALE_DESCRIPTORS.en;
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#0d1f3c" },
        { property: "og:site_name", content: "SpendBrant" },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: desc.ogLocale },
      ],
      links: [{ rel: "stylesheet", href: siteCss }],
    };
  },
  component: RootLayout,
});

function RootLayout() {
  const locale = Route.useRouteContext().getLocale();
  const desc = LOCALE_DESCRIPTORS[locale] || LOCALE_DESCRIPTORS.en;
  const gaScript = `(function(){if(location.hostname!=="spendbrant.windseed.app"||navigator.webdriver)return;if(/bot|crawl|spider|headless|lighthouse|playwright|puppeteer/i.test(navigator.userAgent||""))return;var loaded=false;function load(){if(loaded)return;loaded=true;var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}";document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag("js",new Date());gtag("config","${GA4_ID}");(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");}["pointerdown","keydown","scroll"].forEach(function(e){window.addEventListener(e,load,{once:true,passive:true});});setTimeout(load,4500);})();`;
  return <html lang={desc.htmlLang}><head><HeadContent /></head><body><Outlet /><script dangerouslySetInnerHTML={{ __html: gaScript }} /><Scripts /></body></html>;
}
