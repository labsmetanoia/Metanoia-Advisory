// Carousel — turning a note into pages for a LinkedIn document post, and checking them. No page code, so the tests
// can run it in Node. A carousel is a cover, content pages (a headline that states a conclusion, a short text, an
// optional big figure) and a closing page with where to read more.
import { classifyTitle } from "../audit/checks.js";

export const SITE = "metanoiaadvisors.com";
const LABEL = { en: { note: "Note", newsletter: "Newsletter", flagship: "Report", read: "Read the full note", check: "Check your own slide titles free", by: "Metanoia Advisory", insights: "insights", tool: "strategic-storytelling/headline-check" },
  id: { note: "Catatan", newsletter: "Buletin", flagship: "Laporan", read: "Baca catatan lengkapnya", check: "Periksa judul slide Anda, gratis", by: "Metanoia Advisory", insights: "wawasan", tool: "storytelling-strategis/cek-judul" } };
export const labels = (lang) => LABEL[lang === "id" ? "id" : "en"];

// Markdown to plain text: links keep their words, emphasis marks go, whitespace collapses.
export const plain = (s) => String(s || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/(\*\*|__)(.+?)\1/g, "$2").replace(/(^|[^*\w])[*_]([^*_\n]+)[*_](?=[^*\w]|$)/g, "$1$2").replace(/`([^`]+)`/g, "$1").replace(/\s+/g, " ").trim();
export const words = (s) => (String(s || "").trim() ? String(s).trim().split(/\s+/).length : 0);
// The first sentences of a text, up to `max` words, ending on a full stop where one is in reach.
export function firstSentences(text, max = 45) {
  const sentences = plain(text).match(/[^.!?]+[.!?]+(?:["')\]]+)?|[^.!?]+$/g) || []; let out = "";
  for (const s of sentences) { const next = (out + " " + s.trim()).trim(); if (words(next) > max) break; out = next; }
  if (!out && sentences[0]) out = plain(sentences[0]).split(/\s+/).slice(0, max).join(" ") + "…";
  return out;
}

// Sections of a markdown body: { heading, blocks: [text | { table: [[...]] } | { list: [...] }] }.
export function sections(md) {
  const out = []; let cur = { heading: "", blocks: [] };
  for (const block of String(md || "").replace(/\r/g, "").split(/\n{2,}/)) {
    const b = block.trim(); if (!b) continue;
    if (/^#\s+/.test(b) && b.split("\n").length === 1) continue;   // the title (# …) goes on the cover, not on a page of its own
    const h = /^#{2,3}\s+(.+)$/m.exec(b);
    if (h && b.split("\n").length === 1) { if (cur.heading || cur.blocks.length) out.push(cur); cur = { heading: plain(h[1]), blocks: [] }; continue; }
    const lines = b.split("\n");
    if (lines.every((l) => /^\s*\|.*\|\s*$/.test(l))) { const rows = lines.filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => plain(c))); cur.blocks.push({ table: rows }); continue; }
    if (lines.every((l) => /^\s*(?:[-*•]|\d+[.)])\s+/.test(l) || /^\s{2,}\S/.test(l))) { cur.blocks.push({ list: lines.filter((l) => /^\s*(?:[-*•]|\d+[.)])\s+/.test(l)).map((l) => plain(l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ""))) }); continue; }
    if (/^\*[^*].*\*$/.test(b) && words(b) < 12) continue;   // an italic aside such as "The examples are illustrative."
    cur.blocks.push(plain(b));
  }
  if (cur.heading || cur.blocks.length) out.push(cur);
  return out;
}

// A draft carousel from a website insight (its JSON file) or from pasted markdown.
export function fromNote(src, lang = "en") {
  const L = labels(lang), isJson = src && typeof src === "object";
  const pick = (v) => (v && typeof v === "object" ? v[lang] || v.en || "" : v || "");
  const md = isJson ? pick(src.body) : String(src || ""), secs = sections(md);
  let title = isJson ? pick(src.title) : "", summary = isJson ? pick(src.summary) : "";
  if (!title) { const h1 = /^#\s+(.+)$/m.exec(md); title = h1 ? plain(h1[1]) : secs[0]?.heading || ""; }
  const kicker = isJson ? L[src.type] || L.note : L.note;
  const slides = [{ type: "cover", kicker, headline: title, body: firstSentences(summary || (typeof secs[0]?.blocks[0] === "string" ? secs[0].blocks[0] : ""), 40), figure: "" }];
  for (const s of secs) {
    if (!s.heading) continue;
    const text = s.blocks.find((b) => typeof b === "string"), table = s.blocks.find((b) => b.table), list = s.blocks.find((b) => b.list);
    let body = text ? firstSentences(text, 45) : "";
    if (!body && table) body = table.table.slice(1, 4).map((r) => r.slice(0, 2).join(" → ")).join("\n");
    if (!body && list) body = list.list.slice(0, 4).map((x) => `• ${firstSentences(x, 14)}`).join("\n");
    slides.push({ type: "content", kicker: "", headline: s.heading, body, figure: "" });
  }
  const url = isJson && src.slug ? `${SITE}/${lang === "id" ? "id" : "en"}/${L.insights}/${pick(src.slug)}/` : `${SITE}/${lang === "id" ? "id" : "en"}/${L.insights}/`;
  slides.push({ type: "end", kicker: "", headline: L.read, body: `${url}\n\n${L.check}:\n${SITE}/${lang === "id" ? "id" : "en"}/${L.tool}/`, figure: "" });
  return { lang: lang === "id" ? "id" : "en", slides };
}

// What to fix before posting. level: error stops the export; warn is advice.
export function problems(c) {
  const out = [], s = c.slides || [], content = s.filter((x) => x.type === "content");
  if (s.length < 3) out.push({ level: "error", text: "A carousel needs a cover, at least one content page and a closing page." });
  if (s.length > 12) out.push({ level: "warn", text: `${s.length} pages. Most readers stop by the eighth; keep to ten or fewer.` });
  s.forEach((x, i) => { const n = i + 1;
    if (!x.headline.trim()) out.push({ level: "error", text: `Page ${n}: no headline.` });
    if (x.type === "content" && x.headline.trim()) { const k = classifyTitle(x.headline, c.lang).kind; if (k === "label" || k === "topic") out.push({ level: "warn", text: `Page ${n}: "${x.headline.trim()}" names a topic. State the conclusion, so the headlines alone tell the story.` }); }
    if (words(x.headline) > 18) out.push({ level: "warn", text: `Page ${n}: the headline runs to ${words(x.headline)} words; 15 or fewer reads at a glance.` });
    if (x.type !== "end" && words(x.body) > 50) out.push({ level: "warn", text: `Page ${n}: ${words(x.body)} words of text; 45 or fewer fits a phone screen.` });
    if (x.overflow) out.push({ level: "error", text: `Page ${n}: the text does not fit the page. Shorten it.` }); });
  if (!content.length) out.push({ level: "error", text: "Add at least one content page." });
  return out;
}
