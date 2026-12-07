// Deck Auditor — the audit itself. Three pillars, as the firm sells them:
//   structure  "Consulting structure": an answer-first storyline carried by action titles
//   design     "Executive-grade design": one typographic system, one grid, nothing left over from drafting
//   numbers    "Numbers that match": every figure agrees with every other mention of it and with its own arithmetic
// Each finding names the slides and shapes it concerns so the reader can go straight to them.
import { detectLanguage, collectFacts, metricGroups, arithmeticChecks, headlineChecks, sameValue, PERIOD } from "./numbers.js";

const VERB_EN = /\b(driven|supported|boosted|offset|sustained|maintained|remained|declined|increased|decreased|expanded|contracted|recorded|posted|achieved|delivered|outgrew|beat|missed|surpassed|widened|narrowed|accelerated|slowed|is|are|was|were|be|been|has|have|had|will|would|can|could|should|must|may|does|do|did|needs?|requires?|shows?|drives?|delivers?|remains?|becomes?|grows?|grew|rose|rises?|fell|falls?|leads?|led|gives?|takes?|makes?|keeps?|puts?|holds?|wins?|won|lost|loses?|cuts?|adds?|pays?|costs?|saves?|doubles?|triples?|halves|exceeds?|outperforms?|lags?|depends?|comes?|came|accounts?|represents?|supplied|supplies|recovered|reached|carry|carries|means?|lets?|allows?|enables?|turns?|moves?|shifts?|held|stood|stands?|stays?|sits?|kept|built|sold|bought|brought|brings?|made|took|gave|went|saw|beat|met|spent|paid|ran|began|begins?|broke|drove|shrank|shrinks?|slid|sank|continues?|improves?|expands?|generates?|creates?|reduces?|raises?|lowers?|reflects?|provides?|outpaces?|outstrips?|offsets?|overtook|overtakes?|outgrew|underperforms?|slows?|accelerates?|stabili[sz]es?|widens?|narrows?)\b|\S\s+\w{3,}ed\b/i;   // "-ed" counts unless it opens the title ("Proposed structure"); "-ing" nouns (pricing, storytelling) do not
const VERB_ID = /\b(adalah|akan|telah|sudah|dapat|harus|perlu|naik|turun|tumbuh|tetap|menjadi|memiliki|menunjukkan|mendorong|memberikan|menghasilkan|mencapai|menurun|meningkat|butuh|ada|merupakan)\b|\b(me|mem|men|meng|ber|di|ter)[a-z]{4,}\b/i;
const EXEMPT = /^(executive summary|ringkasan eksekutif|key messages?|pesan utama|next steps?|langkah (selanjutnya|berikutnya)|agenda|contents?|table of contents?|appendix|appendices|lampiran|daftar isi|thank you|thanks|terima kasih|q\s?&\s?a|questions\??|disclaimer|important notice|glossary|contact|kontak|backup|back-up)\b/i;
const DRAFT = /\b(lorem ipsum|tbd|tbc|to be (?:confirmed|determined|updated)|placeholder|xx+%?|x\.x+|\?\?+|insert (?:text|chart|image|logo|here)|click to (?:add|edit)|klik untuk|dummy|sample text|update (?:this|number|figure)|check (?:this|number|figure)|\[[^\]]{0,40}\])/i;
// nouns, adjectives and prepositions that begin like a prefixed verb: "Laba Bersih dan Dividen", "Keuangan Berkelanjutan", "Komitmen terhadap ESG"
const NOT_VERB_ID = /\b(bersih|berita|berkelanjutan|bersama|berbagai|berdasarkan|berikut(nya)?|direksi|direktur|direktorat|dividen|digital(isasi)?|distribusi|divisi|diversifikasi|dinamika|dimensi|disiplin|diskusi|diskon|terhadap|termasuk|tersebut|terutama|tertentu|terbesar|terbaik|tertinggi|terendah|terbaru|terkini|terima|menteri|mengenai|menurut|menengah|menara|mentah|memang)\b/gi;
const PLAN_NOUN = /^(strateg(y|ies)|plans?|steps?|ways?|initiatives?|efforts?|measures?|actions?|roadmap|program(me)?s?|priorit(y|ies)|how|what|where|when)\b/i;
// pages every investor deck carries and nobody reads for a message: the disclaimer and the closing page
const BOILER = /\bdisclaimer\b|\bpenafian\b|forward[- ]looking statements?|pernyataan berwawasan ke depan/i, CLOSING = /\b(thank you|terima kasih)\b/i;
const SOURCE = /^\s*(sources?|sumber|note|notes|catatan|keterangan)\s*[:.]/im;
const mode = (arr) => { const m = new Map(); for (const v of arr) m.set(v, (m.get(v) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1])[0]; };
const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);
const list = (ns, max = 12) => { const u = [...new Set(ns)].sort((a, b) => a - b); return u.length > max ? `${u.slice(0, max).join(", ")} and ${u.length - max} more` : u.join(", "); };
export const wordCount = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’%.,-]*/gu) || []).length;

// a summary near the front, and a page that states the decision or next steps
export const SUMMARY_RE = /executive summary|ringkasan eksekutif|key messages?|summary|ringkasan|at a glance|sekilas|overview of (the )?(recommendation|findings)/i;
export const ASK_RE = /\b(recommendation|recommend|next steps?|decision|the ask|approval|rekomendasi|langkah (selanjutnya|berikutnya)|keputusan|persetujuan)\b/i;

export function classifyTitle(text, lang) {
  // "(1/2)", "(2 of 3)", "(cont'd)", "(lanjutan)" number the pages of one topic: not a figure, and not part of the title's point
  const t = text.trim().replace(/\s*[([]\s*(?:\d+\s*(?:\/|of|dari)\s*\d+|cont(?:inued|['’]d)?\.?|lanjutan)\s*[)\]]\s*$/i, ""), n = wordCount(t); if (!t) return { kind: "missing", words: 0 };
  if (EXEMPT.test(t)) return { kind: "exempt", words: n };
  // a period or a year ("9M 2025", "FY26", "2027") dates a title; it is not a finding, so it does not make a title a conclusion
  // "Strategies to improve operations", "Plan to reduce cost", "How to read this page": the verb after "to" names the topic, it does not state a result
  const tv = lang !== "id" && PLAN_NOUN.test(t) ? t.replace(/\bto\s+\w+/gi, " ") : t;
  const verb = lang === "id" ? VERB_ID.test(tv.replace(NOT_VERB_ID, " ")) : VERB_EN.test(tv), figure = /\d/.test(t.replace(/\b\d{1,2}\s+\p{L}{3,9}\.?\s+(?:19|20)\d{2}\b/gu, " ").replace(new RegExp(PERIOD.source, "gi"), " ").replace(/\b(?:19|20)\d{2}\b/g, " "));
  if (n >= 6 && (verb || figure)) return { kind: "action", words: n };
  if (n >= 5 && figure) return { kind: "action", words: n };   // "SME loans: 5.7% YoY growth" states its finding
  if (n >= 4 && verb) return { kind: "action", words: n };
  return { kind: n <= 5 ? "label" : "topic", words: n };
}

// Two language versions in one file: a point where the pages before it read as one language and the pages after it as the other,
// with both parts a real share of the deck. Pages too short to tell (covers, dividers, charts) do not count either way.
export function languageVersions(slides) {
  const sure = slides.map((s) => { const d = detectLanguage(s.text); return d.en + d.id >= 6 && d.share >= 0.7 ? d.lang : null; }), n = slides.length;
  if (sure.filter(Boolean).length < 8) return null;
  let best = null;
  for (let k = Math.ceil(n * 0.35); k <= Math.floor(n * 0.65); k++) for (const a of ["id", "en"]) {
    let first = 0, second = 0, wrong = 0; sure.forEach((l, i) => { if (!l) return; if (i < k) { if (l === a) first++; else wrong++; } else if (l !== a) second++; else wrong++; });
    if (first < 3 || second < 3 || wrong > (first + second) * 0.15) continue;
    const c = { k, a, wrong, off: Math.abs(k - n / 2) }; if (!best || c.wrong < best.wrong || (c.wrong === best.wrong && c.off < best.off)) best = c;
  }
  return best ? [{ lang: best.a, from: slides[0].index, to: slides[best.k - 1].index }, { lang: best.a === "id" ? "en" : "id", from: slides[best.k].index, to: slides[n - 1].index }] : null;
}

export function audit(deck, options = {}) {
  const findings = []; let seq = 0;
  const add = (pillar, f) => { const x = { id: `f${++seq}`, pillar, severity: "medium", slides: f.slide ? [f.slide] : [], refs: f.slide && f.shapeId ? [{ slide: f.slide, shapeId: f.shapeId }] : [], ...f }; x.slides = [...new Set(x.slides)].sort((a, b) => a - b); findings.push(x); };
  const document = deck.height > deck.width * 1.05;   // portrait pages are a report, not slides: density and type-size rules for slides do not apply
  const lang = detectLanguage(deck.slides.map((s) => s.text).join("\n")).lang; deck.lang = lang;
  const live = deck.slides.filter((s) => !s.hidden), n = live.length;
  // Two language versions in one file (the Indonesian pages, then the same pages in English, or the reverse): common in listed companies' decks.
  // Each half is then read in its own language: titles, number formats, repeated titles and "a page in the other language".
  const versions = languageVersions(deck.slides); deck.versions = versions;
  for (const s of deck.slides) { const v = versions && versions.find((x) => s.index >= x.from && s.index <= x.to); s.lang = v ? v.lang : lang; s.version = v ? versions.indexOf(v) : 0; }
  const plain = (s) => !s.shapes.some((x) => x.kind === "chart" || x.kind === "table");
  const boiler = (s) => plain(s) && (BOILER.test(s.text.slice(0, 500)) || (s.words <= 80 && CLOSING.test(s.text.slice(0, 200))));
  // the agenda shown again before each section, with nothing else on the page: a divider, however the PDF reader titled it
  const textKey = (s) => [...new Set((s.text.toLowerCase().match(/\p{L}{3,}/gu) || []))].sort().join(" "), keyCount = new Map(); for (const s of live) { const k = textKey(s); keyCount.set(k, (keyCount.get(k) || 0) + 1); }
  const repeated = (s) => plain(s) && s.words >= 3 && s.words <= 40 && keyCount.get(textKey(s)) >= 3;
  // a contents or contact page whose heading the PDF reader did not pick out as a title is still that page
  const headed = (s) => !s.title && plain(s) && EXEMPT.test(s.text.trim().slice(0, 60));
  const isCover = (s) => s.index === 1 || (versions && versions.some((v) => v.from === s.index)) || repeated(s) || (!s.shapes.some((x) => x.kind === "chart" || x.kind === "table" || (x.kind === "picture" && x.w * x.h < deck.width * deck.height * 0.9 && x.w * x.h > deck.width * deck.height * 0.04)) && s.words <= 12);   // cover and section dividers
  const langOf = (s) => { const d = detectLanguage(s.text); return d.en + d.id >= 4 && d.share >= 0.7 ? d.lang : s.lang; };
  const content = live.filter((s) => !isCover(s) && !boiler(s) && !(s.title && EXEMPT.test(s.title.text)));

  /* ---------- structure ---------- */
  const titles = live.map((s) => ({ s, ...(boiler(s) || repeated(s) || headed(s) ? { kind: "exempt", words: 0 } : s.title ? classifyTitle(s.title.text, langOf(s)) : { kind: "missing", words: 0 }) }));
  for (const t of titles) { t.cover = isCover(t.s); t.s.titleKind = t.cover && t.kind !== "action" ? (t.kind === "missing" ? "missing" : "cover") : t.kind; }
  // a section divider repeats the agenda with the current section highlighted: it has no title of its own and needs none
  const wordSet = (t) => new Set((t.match(/\p{L}{3,}/gu) || []).map((w) => w.toLowerCase())), agendaSets = live.filter((s) => s.title && EXEMPT.test(s.title.text)).map((s) => wordSet(s.text));
  const divider = (s) => { const w = wordSet(s.text); return w.size >= 3 && agendaSets.some((a) => { let k = 0; for (const x of w) if (a.has(x)) k++; return k / w.size >= 0.6; }); };
  const labels = titles.filter((t) => !t.cover && (t.kind === "label" || t.kind === "topic")), missing = titles.filter((t) => t.kind === "missing" && !t.cover && t.s.words > 8 && !divider(t.s));
  const judged = titles.filter((t) => t.kind !== "exempt" && !(t.cover && t.kind !== "action")), actionShare = pct(judged.filter((t) => t.kind === "action").length, judged.length || 1);
  if (labels.length) add("structure", { code: "label-titles", severity: labels.length > content.length * 0.4 ? "high" : "medium", title: `${labels.length} slide${labels.length > 1 ? "s have" : " has"} a label where a conclusion should be`, detail: `An action title is a full sentence that states what the page proves. These titles name a topic instead: ${labels.slice(0, 6).map((t) => `"${t.s.title.text.slice(0, 60)}" (${t.s.index})`).join("; ")}${labels.length > 6 ? "; …" : ""}.`, slides: labels.map((t) => t.s.index), refs: labels.map((t) => ({ slide: t.s.index, shapeId: t.s.title.shapeId })) });
  if (missing.length) add("structure", { code: "no-title", severity: "high", title: `${missing.length} slide${missing.length > 1 ? "s have" : " has"} no title`, detail: `A reader skimming the deck by its titles loses the thread on slide${missing.length > 1 ? "s" : ""} ${list(missing.map((t) => t.s.index))}.`, slides: missing.map((t) => t.s.index) });
  const long = titles.filter((t) => t.words > 24); if (long.length) add("structure", { code: "long-title", severity: "low", title: `${long.length} title${long.length > 1 ? "s run" : " runs"} past two lines`, detail: `Titles over about 24 words stop being read as one thought: slide${long.length > 1 ? "s" : ""} ${list(long.map((t) => t.s.index))}.`, slides: long.map((t) => t.s.index), refs: long.map((t) => ({ slide: t.s.index, shapeId: t.s.title.shapeId })) });
  const seen = new Map(); for (const t of titles) if (t.s.title && !t.cover && t.kind !== "exempt") { const k = t.s.title.text.toLowerCase().replace(/\s+/g, " ").replace(/\s*\(?(cont(inued|'d|\.)?|lanjutan|\d+\/\d+)\)?$/i, ""); const kv = `${t.s.version}|${k}`; if (!seen.has(kv)) seen.set(kv, []); seen.get(kv).push(t.s.index); }
  const CONT = /\s*\(?(cont(inued|'d|\.)?|lanjutan|\d+\/\d+)\)?$/i, contAt = new Set(titles.filter((t) => t.s.title && CONT.test(t.s.title.text.trim())).map((t) => t.s.index));
  // "(1/2)", "(cont.)", "(lanjutan)": the deck says the pages continue one point, which is not a repeated title
  for (const [kv, where] of seen) { const k = kv.slice(kv.indexOf("|") + 1); if (where.length > 1 && where.filter((i) => contAt.has(i)).length < where.length - 1) add("structure", { code: "duplicate-title", severity: "medium", title: `The same title is used on ${where.length} slides`, detail: `"${k.slice(0, 90)}" appears on slides ${list(where)}. Each page should make its own point; if it is one argument over several pages, say what each adds.`, slides: where }); }
  if (n >= 8) {
    const front = live.slice(0, 4).some((s) => SUMMARY_RE.test((s.title && s.title.text) || s.text.slice(0, 80)));
    if (!front) add("structure", { code: "no-summary", severity: "medium", title: "No executive summary in the first pages", detail: "A senior reader should be able to stop after page two or three with the answer. No page near the front is titled as a summary or key messages.", slides: [] });
    const ask = live.some((s) => ASK_RE.test((s.title && s.title.text) || ""));
    if (!ask) add("structure", { code: "no-ask", severity: "low", title: "No page states the decision or next steps", detail: "None of the titles names a recommendation, a decision or next steps. If the deck asks for something, give the request its own page.", slides: [] });
  }
  const prose = (s) => s.textWords ?? s.words, dense = document ? [] : content.filter((s) => prose(s) > 150); if (dense.length) add("structure", { code: "dense", severity: "low", title: `${dense.length} slide${dense.length > 1 ? "s carry" : " carries"} more than 150 words`, detail: `Slide${dense.length > 1 ? "s" : ""} ${dense.map((s) => `${s.index} (${prose(s)})`).join(", ")}. Past that, a page is read as a document, not presented. Split it or move detail to an appendix.`, slides: dense.map((s) => s.index) });
  const foreign = content.map((s) => ({ s, d: detectLanguage(s.text) })).filter((x) => x.d.en + x.d.id >= 6 && x.d.lang !== x.s.lang && x.d.share >= 0.7);
  const other = (l) => (l === "en" ? "Indonesian" : "English");
  if (foreign.length && !versions) add("structure", { code: "language", severity: "medium", title: `${foreign.length} slide${foreign.length > 1 ? "s are" : " is"} in ${other(lang)} in ${lang === "en" ? "an English" : "an Indonesian"} deck`, detail: `Slide${foreign.length > 1 ? "s" : ""} ${list(foreign.map((x) => x.s.index))}. Check that this is intended and not a page left over from the other language version.`, slides: foreign.map((x) => x.s.index) });
  if (foreign.length && versions) add("structure", { code: "language", severity: "medium", title: `${foreign.length} slide${foreign.length > 1 ? "s are" : " is"} in the other language of ${foreign.length > 1 ? "their" : "its"} half of the deck`, detail: `The file holds two versions: ${versions.map((v) => `slides ${v.from} to ${v.to} in ${v.lang === "id" ? "Indonesian" : "English"}`).join(", ")}. Slide${foreign.length > 1 ? "s" : ""} ${list(foreign.map((x) => x.s.index))} ${foreign.length > 1 ? "read" : "reads"} as the other language: a page copied across and not translated.`, slides: foreign.map((x) => x.s.index) });

  /* ---------- numbers ---------- */
  const facts = collectFacts(deck, lang), groups = metricGroups(facts);
  // A figure is compared with the same metric on another page about the same subject, or with a summary page. Two values
  // on one page are two series of a chart or two rows of a table; the same metric on pages about different segments
  // ("Corporate loans…" and "SME loans…") is two subjects. Both read as a mismatch to a machine and are not one.
  const STOPS = new Set(["the", "a", "an", "our", "we", "in", "of", "and", "for", "to", "on", "at", "by", "with", "its", "their", "total", "key", "new", "yang", "dan", "di", "ke", "dari", "untuk", "pada", "kami", "total"]);
  // A run of pages titled "Loan detail: corporate loan", "Loan detail: SME loan" … shows the same breakdown once per book:
  // the subject of each page is what follows the shared heading, in full.
  const SERIES = /^(.{3,60}?)(?:\s*:\s+|\s+[–—|-]\s+)(\S.*)$/, seriesKey = (t) => { const m = SERIES.exec(t || ""); return m ? m[1].toLowerCase().replace(/\s+/g, " ") : null; }, seriesCount = new Map();
  for (const s of live) { const k = seriesKey(s.title && s.title.text); if (k) seriesCount.set(k, (seriesCount.get(k) || 0) + 1); }
  const subject = (i) => { const sl = deck.slides.find((x) => x.index === i), t = sl && sl.title ? sl.title.text : ""; if (!t || EXEMPT.test(t) || SUMMARY_RE.test(t)) return null;
    if (seriesCount.get(seriesKey(t)) >= 2) return SERIES.exec(t)[2].toLowerCase().replace(/\s+/g, " ").trim();
    const w = (t.toLowerCase().match(/\p{L}{2,}/gu) || []).filter((x) => !STOPS.has(x)); return w[0] || null; };
  // the same digits in both language versions ("67.440" on the Indonesian page and on its English twin) are one figure, however each half punctuates numbers
  const sameRaw = (a, b) => a.raw.replace(/\s+/g, "") === b.raw.replace(/\s+/g, "");
  // only the figures that truly disagree are reported: within one subject, or against a summary page
  const clash = (g) => { const f = g.facts, hit = new Set(); for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) { const a = f[i], b = f[j]; if (a.slide === b.slide || sameValue(a, b) || sameRaw(a, b)) continue; const sa = subject(a.slide), sb = subject(b.slide); if (!sa || !sb || sa === sb) { hit.add(a); hit.add(b); } } return f.filter((x) => hit.has(x)); };
  for (const g of groups.filter((x) => x.status === "mismatch")) { const fs = clash(g); if (!fs.length) continue; const slides = [...new Set(fs.map((f) => f.slide))]; add("numbers", { code: "mismatch", severity: "high", title: `"${g.label}"${g.periods.length ? ` (${g.periods.join(", ")})` : ""} is shown as ${[...new Set(fs.map((f) => f.raw.replace(/\s+/g, " ")))].join(" and ")}`, detail: fs.map((f) => `Slide ${f.slide}: ${f.raw} — ${f.context}`).join("\n"), slides, refs: fs.map((f) => ({ slide: f.slide, shapeId: f.shapeId })), group: g }); }
  const prec = groups.filter((x) => x.status === "precision"); if (prec.length) add("numbers", { code: "precision", severity: "low", title: `${prec.length} figure${prec.length > 1 ? "s are" : " is"} shown with different rounding in different places`, detail: prec.slice(0, 8).map((g) => `"${g.label}": ${[...new Set(g.facts.map((f) => `${f.raw} (slide ${f.slide})`))].join(", ")}`).join("\n"), slides: [...new Set(prec.flatMap((g) => g.facts.map((f) => f.slide)))], refs: prec.flatMap((g) => g.facts.map((f) => ({ slide: f.slide, shapeId: f.shapeId }))) });
  for (const f of arithmeticChecks(deck, lang)) add("numbers", f);
  for (const f of headlineChecks(deck, facts)) add("numbers", f);
  const unsourced = content.filter((s) => { const data = s.shapes.some((x) => (x.kind === "chart" && x.chart) || x.kind === "table") || facts.filter((f) => f.slide === s.index && f.where === "body").length >= 5; return data && !SOURCE.test(s.text); });
  if (unsourced.length) add("numbers", { code: "no-source", severity: unsourced.length > 2 ? "medium" : "low", title: `${unsourced.length} data slide${unsourced.length > 1 ? "s have" : " has"} no source line`, detail: `Slide${unsourced.length > 1 ? "s" : ""} ${list(unsourced.map((s) => s.index))} show${unsourced.length > 1 ? "" : "s"} a chart, a table or several figures without "Source:" or "Note:". A figure without a source is the first thing a board member questions.`, slides: unsourced.map((s) => s.index) });

  /* ---------- design ---------- */
  const drafts = []; for (const s of live) for (const sh of s.shapes) { const m = DRAFT.exec(sh.text || ""); if (m) drafts.push({ slide: s.index, shapeId: sh.id, hit: m[0] }); }
  // text a picture was drawn over (the PDF reader sets it aside): invisible on the page, still found by search or by copying the page
  const buried = live.filter((s) => s.hiddenText && wordCount(s.hiddenText) >= 4);
  if (buried.length) add("design", { code: "hidden-text", severity: "medium", title: `Text is hidden under a picture on ${buried.length} slide${buried.length > 1 ? "s" : ""}`, detail: `It cannot be seen on the page, but it is still in the file: anyone can find it by searching or by copying the page. It is usually an earlier version of the slide. ${buried.slice(0, 4).map((s) => `Slide ${s.index}: "${s.hiddenText.slice(0, 140)}${s.hiddenText.length > 140 ? "…" : ""}"`).join(" ")}`, slides: buried.map((s) => s.index) });
  if (drafts.length) add("design", { code: "draft-marks", severity: "high", title: `${drafts.length} draft marker${drafts.length > 1 ? "s are" : " is"} still in the deck`, detail: drafts.slice(0, 10).map((d) => `Slide ${d.slide}: "${d.hit}"`).join("\n"), slides: drafts.map((d) => d.slide), refs: drafts });
  if (deck.kind === "pptx") {
    const empties = live.flatMap((s) => s.shapes.filter((x) => x.emptyPlaceholder && !["slidenum", "date", "footer"].includes(x.role)).map((x) => ({ slide: s.index, shapeId: x.id })));
    if (empties.length) add("design", { code: "empty-placeholder", severity: "low", title: `${empties.length} empty placeholder${empties.length > 1 ? "s" : ""} left on slides`, detail: `Slide${empties.length > 1 ? "s" : ""} ${list(empties.map((e) => e.slide))}. They do not print, but they show "Click to add text" to anyone who opens the file to edit it. Delete them.`, slides: empties.map((e) => e.slide), refs: empties });
    // typefaces
    const fontChars = new Map(), fontSlides = new Map(); let total = 0;
    for (const s of live) for (const sh of s.shapes) for (const p of sh.paras) for (const r of p.runs) { const c = r.text.trim().length; if (!c || !r.font) continue; total += c; fontChars.set(r.font, (fontChars.get(r.font) || 0) + c); if (!fontSlides.has(r.font)) fontSlides.set(r.font, new Map()); fontSlides.get(r.font).set(s.index, sh.id); }
    const ranked = [...fontChars.entries()].sort((a, b) => b[1] - a[1]); deck.fonts = ranked.map(([f, c]) => ({ font: f, share: pct(c, total), slides: [...fontSlides.get(f).keys()] }));
    const house = options.brand && options.brand.fonts ? [options.brand.fonts.heading, options.brand.fonts.body] : null;
    const stray = deck.fonts.filter((f, i) => (house ? !house.includes(f.font) : (i >= 2 && f.share < 8) || (i >= 1 && f.share < 10 && f.slides.length <= Math.max(1, n * 0.15))));   // a real second typeface recurs across the deck
    const titleFonts = live.map((s) => s.title && s.shapes.find((x) => x.id === s.title.shapeId)).filter((x) => x && x.font && !stray.some((f) => f.font === x.font)).map((x) => x.font), keep = deck.fonts.filter((f) => !stray.includes(f));
    const fontData = { stray: stray.map((f) => f.font), body: house ? house[1] : keep.length ? keep[0].font : null, heading: house ? house[0] : titleFonts.length ? mode(titleFonts)[0] : keep.length ? keep[0].font : null };
    if (stray.length) add("design", { code: "fonts", data: fontData, severity: stray.some((f) => f.share >= 3) ? "medium" : "low", title: `${stray.length} stray typeface${stray.length > 1 ? "s" : ""} beside ${house ? "the house fonts" : deck.fonts.filter((f) => !stray.includes(f)).slice(0, 2).map((f) => f.font).join(" and ")}`, detail: stray.map((f) => `${f.font}: ${f.share < 1 ? "under 1" : f.share}% of the text, on slide${f.slides.length > 1 ? "s" : ""} ${list(f.slides, 8)}`).join("\n"), slides: [...new Set(stray.flatMap((f) => f.slides))], refs: stray.flatMap((f) => [...fontSlides.get(f.font).entries()].map(([slide, shapeId]) => ({ slide, shapeId }))) });
    // pictures: stretched or too coarse
    const stretched = [], coarse = [];
    for (const s of live) for (const sh of s.shapes) if (sh.kind === "picture" && sh.image && sh.w > 20 && sh.h > 20) { const cw = sh.image.pxW * (1 - sh.crop.l - sh.crop.r), chh = sh.image.pxH * (1 - sh.crop.t - sh.crop.b), ratio = (sh.w / sh.h) / (cw / chh); if (Math.abs(ratio - 1) > 0.04) stretched.push({ slide: s.index, shapeId: sh.id, by: Math.round(Math.abs(ratio - 1) * 100) }); const ppi = cw / (sh.w / 72); if (ppi < 96 && sh.w > deck.width * 0.18) coarse.push({ slide: s.index, shapeId: sh.id, ppi: Math.round(ppi) }); }
    if (stretched.length) add("design", { code: "stretched", severity: "medium", title: `${stretched.length} picture${stretched.length > 1 ? "s are" : " is"} stretched out of proportion`, detail: stretched.map((p) => `Slide ${p.slide}: distorted by ${p.by}%`).join("\n") + "\nReset the picture's size, then crop instead of dragging a side handle.", slides: stretched.map((p) => p.slide), refs: stretched });
    if (coarse.length) add("design", { code: "low-res", severity: "medium", title: `${coarse.length} picture${coarse.length > 1 ? "s are" : " is"} too coarse for the size shown`, detail: coarse.map((p) => `Slide ${p.slide}: ${p.ppi} pixels per inch`).join("\n") + "\nBelow about 96 it looks soft on screen; print needs 150 or more.", slides: coarse.map((p) => p.slide), refs: coarse });
    // page furniture
    const numbered = content.filter((s) => s.shapes.some((x) => x.role === "slidenum" || x.paras.some((p) => p.runs.some((r) => r.field === "slidenum"))));
    if (numbered.length >= content.length * 0.5 && numbered.length < content.length) { const miss = content.filter((s) => !numbered.includes(s)); add("design", { code: "page-number", severity: "low", title: `${miss.length} slide${miss.length > 1 ? "s have" : " has"} no page number`, detail: `Most slides are numbered; slide${miss.length > 1 ? "s" : ""} ${list(miss.map((s) => s.index))} ${miss.length > 1 ? "are" : "is"} not.`, slides: miss.map((s) => s.index) }); }
  }
  // titles: one size, one position. In a PDF the title is inferred from the page, so where more than a quarter of the
  // titles differ the deck has no single title style to hold a page against, and no count is given.
  const tshapes = content.filter((s) => s.title).map((s) => ({ s, sh: s.shapes.find((x) => x.id === s.title.shapeId) })).filter((x) => x.sh && x.sh.hasBox);
  if (tshapes.length >= 4) {
    const sized = tshapes.filter((x) => x.sh.size); if (sized.length >= 4) { const [ms] = mode(sized.map((x) => x.sh.size)); const off = sized.filter((x) => Math.abs(x.sh.size - ms) > Math.max(1, ms * 0.06) && !(x.sh.size > ms && plain(x.s) && x.s.words <= 90)); /* a larger heading on a page with little else is a section opener, set large on purpose */ if (off.length && off.length <= sized.length * (deck.kind === "pdf" ? 0.25 : 0.5)) add("design", { code: "title-size", data: { size: ms }, severity: "medium", title: `Title size changes on ${off.length} slide${off.length > 1 ? "s" : ""}`, detail: `Most titles are ${ms} pt. ${off.map((x) => `Slide ${x.s.index}: ${x.sh.size} pt`).join("; ")}.${deck.kind === "pptx" ? " Usually the text was shrunk to fit: shorten the title instead." : ""}`, slides: off.map((x) => x.s.index), refs: off.map((x) => ({ slide: x.s.index, shapeId: x.sh.id })) }); }
    const q = (v) => Math.round(v / (deck.width * 0.006)); const [mx] = mode(tshapes.map((x) => q(x.sh.x))), [my] = mode(tshapes.map((x) => q(x.sh.y)));
    const jump = tshapes.filter((x) => Math.abs(q(x.sh.x) - mx) > 2 || Math.abs(q(x.sh.y) - my) > 2); if (jump.length && jump.length <= tshapes.length * 0.4) add("design", { code: "title-position", severity: "low", title: `The title jumps position on ${jump.length} slide${jump.length > 1 ? "s" : ""}`, detail: `On most slides the title starts at the same point. On slide${jump.length > 1 ? "s" : ""} ${list(jump.map((x) => x.s.index))} it sits elsewhere, which shows as a flicker when paging through.`, slides: jump.map((x) => x.s.index), refs: jump.map((x) => ({ slide: x.s.index, shapeId: x.sh.id })) });
  }
  // small type and content past the edge
  const tiny = []; for (const s of document ? [] : content) for (const sh of s.shapes) if (sh.kind === "text" && sh.size && sh.size < (deck.kind === "pdf" ? deck.height * 0.0125 : 9) && sh.chars > 30 && !["footer", "slidenum", "date"].includes(sh.role) && !SOURCE.test(sh.text) && sh.y < deck.height * 0.9) tiny.push({ slide: s.index, shapeId: sh.id, size: sh.size });
  if (tiny.length) add("design", { code: "small-type", severity: "low", title: `Body text below ${deck.kind === "pdf" ? "a readable size" : "9 pt"} on ${new Set(tiny.map((t) => t.slide)).size} slide${new Set(tiny.map((t) => t.slide)).size > 1 ? "s" : ""}`, detail: `Slide${tiny.length > 1 ? "s" : ""} ${list(tiny.map((t) => t.slide))}. Text that small is not read in a meeting room or on a shared screen.`, slides: [...new Set(tiny.map((t) => t.slide))], refs: tiny });
  const over = []; for (const s of live) for (const sh of s.shapes) if (sh.hasBox && (sh.kind === "text" || sh.kind === "table" || sh.kind === "chart") && (sh.x < -1 || sh.y < -1 || sh.x + sh.w > deck.width + 1 || sh.y + sh.h > deck.height + 1)) over.push({ slide: s.index, shapeId: sh.id });
  if (over.length) add("design", { code: "off-slide", severity: "medium", title: `Content runs past the slide edge on ${new Set(over.map((o) => o.slide)).size} slide${new Set(over.map((o) => o.slide)).size > 1 ? "s" : ""}`, detail: `Slide${over.length > 1 ? "s" : ""} ${list(over.map((o) => o.slide))}: a text box, table or chart extends beyond the page and will be cut off in print and PDF.`, slides: [...new Set(over.map((o) => o.slide))], refs: over });
  const lefts = content.flatMap((s) => s.shapes.filter((x) => x.hasBox && x.kind === "text" && x.chars > 20 && x.x < deck.width * 0.3).map((x) => ({ s, x })));
  if (lefts.length >= 8) { const step = deck.width * 0.004, [ml, cnt] = mode(lefts.map((l) => Math.round(l.x.x / step))); if (cnt >= lefts.length * 0.3) { const tight = lefts.filter((l) => l.x.x < ml * step - step * 2.5 && l.x.x >= 0); const sl = [...new Set(tight.map((t) => t.s.index))]; if (sl.length && sl.length <= content.length * 0.4) add("design", { code: "margin", severity: "low", title: `Text breaks the left margin on ${sl.length} slide${sl.length > 1 ? "s" : ""}`, detail: `Most text starts ${Math.round(ml * step)} pt from the left edge. On slide${sl.length > 1 ? "s" : ""} ${list(sl)} a text box starts further out.`, slides: sl, refs: tight.map((t) => ({ slide: t.s.index, shapeId: t.x.id })) }); } }

  const order = { high: 0, medium: 1, low: 2 }; findings.sort((a, b) => order[a.severity] - order[b.severity] || (a.slides[0] || 0) - (b.slides[0] || 0));
  const count = (p) => ({ high: findings.filter((f) => f.pillar === p && f.severity === "high").length, medium: findings.filter((f) => f.pillar === p && f.severity === "medium").length, low: findings.filter((f) => f.pillar === p && f.severity === "low").length });
  return { findings, facts, groups, lang, versions, document, stats: { slides: n, words: live.reduce((a, s) => a + s.words, 0), figures: facts.length, actionShare, titles: titles.length }, pillars: { structure: count("structure"), design: count("design"), numbers: count("numbers") } };
}
