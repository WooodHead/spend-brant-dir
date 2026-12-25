import { createFileRoute } from "@tanstack/react-router";
import { DirectoryPage } from "../components/directory";
import { SiteShell } from "../components/shell";
import { getSyncMessages, loadMessages } from "../lib/i18n";
import { buildMultilingualHeadLinks } from "../lib/i18n-prefix-seo";

const PROD_ORIGIN = "https://spendbrant.windseed.app";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    return { locale, messages: await loadMessages(locale) };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale || "en";
    const m = loaderData?.messages || getSyncMessages("en");
    return {
      meta: [
        { title: m.metaTitle },
        { name: "description", content: m.metaDesc },
        { property: "og:title", content: m.metaTitle },
        { property: "og:description", content: m.metaDesc },
      ],
      links: buildMultilingualHeadLinks(PROD_ORIGIN, "/", locale),
    };
  },
  component: () => {
    const { locale, messages } = Route.useLoaderData();
    return <SiteShell locale={locale} barePath="/" m={messages}><DirectoryPage locale={locale} m={messages} /></SiteShell>;
  },
});
