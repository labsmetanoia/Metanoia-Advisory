import { pageUrl, itemUrl, serviceUrl, legalUrl, langs } from "../../lib/routes.js";

// Central routing + SEO computation for every paginated template.
// Each template paginates over an array of objects with a `lang` property, aliased as `p`.
function urlFor(data, lang) {
  const p = data.p;
  switch (data.pageKey) {
    case "hub": return pageUrl(p.practice.key, lang);
    case "service": return serviceUrl(p.service, lang);
    case "person": return itemUrl("people", p.person, lang);
    case "article": return itemUrl("insights", p.item, lang);
    case "legal": return legalUrl(p.key, lang);
    case "notfound": return `/${lang}/404.html`;
    default: return pageUrl(data.pageKey, lang);
  }
}
// free tools with a preview / live / off switch in site.config.json (tools.*); null for every other page
const toolMode = (data) => (["deckCheck", "headlineCheck", "disclosureCalendar"].includes(data.pageKey) ? (data.site.tools && data.site.tools[data.pageKey]) || "off" : null);
const L = (v, lang) => (v && typeof v === "object" && lang in v ? v[lang] : v);

// Templates without pagination (root chooser, root 404, sitemap) set their own permalink/layout and skip this.
const guard = (fn) => (data) => (data.p ? fn(data) : undefined);

export default {
  eleventyComputed: {
    layout: (data) => (data.p ? "layouts/base.njk" : data.layout),
    lang: (data) => data.p?.lang,
    permalink: (data) => (data.p ? (toolMode(data) === "off" ? false : urlFor(data, data.p.lang)) : data.permalink),
    alternates: guard((data) => Object.fromEntries(langs.map((l) => [l, urlFor(data, l)]))),
    activeNav: guard((data) => {
      const p = data.p;
      if (data.pageKey === "hub") return p.practice.key;
      if (data.pageKey === "service") return p.service.practice;
      if (data.pageKey === "person") return "about";
      if (data.pageKey === "article") return "insights";
      if (["thanks", "brief", "accept"].includes(data.pageKey)) return "contact";
      if (["deckAudit", "deckCheck", "headlineCheck", "disclosureCalendar"].includes(data.pageKey)) return "presentation";
      return data.pageKey;
    }),
    pageTitle: guard((data) => {
      const { p, pages, site, ui } = data; const lang = p.lang; const name = site.name;
      switch (data.pageKey) {
        case "home": return `${name} — ${L(pages.home.seoTitle, lang)}`;
        case "hub": return `${L(site.practiceNames[p.practice.key], lang)} — ${name}`;
        case "service": return `${L(p.service.title, lang)} — ${name}`;
        case "person": return `${p.person.name} — ${L(p.person.role, lang)} — ${name}`;
        case "article": return `${L(p.item.title, lang)} — ${name}`;
        case "legal": return `${L(pages.legal[p.key].title, lang)} — ${name}`;
        case "notfound": return `404 — ${name}`;
        case "thanks": return `${L(ui[lang].thanks.title, lang)} — ${name}`;
        default: return `${L(pages[data.pageKey].seoTitle, lang)} — ${name}`;
      }
    }),
    pageDescription: guard((data) => {
      const { p, pages, ui } = data; const lang = p.lang;
      switch (data.pageKey) {
        case "hub": return L(pages.hubs[p.practice.key].metaDescription, lang);
        case "service": return L(p.service.metaDescription, lang);
        case "person": return L(p.person.summary, lang);
        case "article": return L(p.item.metaDescription, lang);
        case "legal": return L(pages.legal[p.key].metaDescription, lang);
        case "notfound": return "";
        case "thanks": return ui[lang].thanks.text;
        default: return L(pages[data.pageKey].metaDescription, lang);
      }
    }),
    noindex: guard((data) => data.pageKey === "notfound" || data.pageKey === "thanks" || data.pageKey === "accept" || data.pageKey === "portal" || (toolMode(data) !== null && toolMode(data) !== "live") || Boolean(data.p?.item?.draft || data.p?.person?.draft)),
    ogType: guard((data) => (["article"].includes(data.pageKey) ? "article" : "website")),
    ogImage: guard((data) => {
      const map = { home: "home", hub: "hub", service: "service", deckAudit: "service", deckCheck: "service", headlineCheck: "service", disclosureCalendar: "service", article: "insight", person: "person" };
      return `/assets/img/og/og-${map[data.pageKey] || "default"}.png`;
    }),
  },
};
