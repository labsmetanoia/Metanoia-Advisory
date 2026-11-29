// Prospect note — the screen. The deck is read and audited on this computer and dropped; the note's fields are kept
// in this browser. The company can be picked from the Pipeline tab's list, which supplies its contact and its next
// reporting window, and the note is logged there when it is saved.
import { readPptx } from "../audit/pptx.js";
import { readPdf } from "../audit/pdfdeck.js";
import { audit } from "../audit/checks.js";
import { storyline, candidates, noteBlocks, noteHtml, noteText, problems } from "./note.js";
import { noteDocx } from "./docx.js";
import { nextOpening, INDICATIVE, today } from "../pipeline/model.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function toast(msg, kind = "") { const t = el("div", `toast${kind ? ` toast--${kind}` : ""}`, msg); $("toasts").appendChild(t); setTimeout(() => t.remove(), kind === "error" ? 7000 : 3800); }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };

const ps = read("proposals:settings", {});
const S = { f: { lang: "en", company: "", recipient: "", role: "", deck: "", where: "", opening: "", help: "", sender: ps.signatory || "", senderTitle: ps.signatoryTitle || "", senderEmail: ps.email || "", account: "", timing: true, ...read("prospect:fields", {}) },
  deck: null, result: null, file: "", story: [], cands: [], on: new Set(), edits: {}, checked: false };
const accounts = () => read("pipeline:accounts", []);
const acct = () => accounts().find((a) => a.id === S.f.account) || null;
const leadWeeks = () => Number(read("pipeline:settings", {}).leadWeeks) || 8;
const windowOf = () => { const a = acct(); return a && S.f.timing ? nextOpening(a, today(), leadWeeks()) : null; };
const obsChosen = () => S.cands.filter((c) => S.on.has(c.code + c.pages.join())).map((c) => { const k = c.code + c.pages.join(), e = S.edits[k] || {}; return { ...c, headline: { ...c.headline, ...(e.headline || {}) }, text: { ...c.text, ...(e.text || {}) } }; });
const fields = () => ({ ...S.f, date: today(), hasDeck: Boolean(S.deck), window: windowOf(), indicative: INDICATIVE });
const blocks = () => noteBlocks(fields(), S.story, obsChosen());

/* ---------- form ---------- */
function field(label, key, o = {}) { const l = el("label", "field"); l.appendChild(el("span", "", label)); const i = el(o.area ? "textarea" : "input"); if (o.area) i.rows = o.area; else i.type = o.type || "text"; i.value = S.f[key] || ""; i.placeholder = o.ph || "";
  i.addEventListener("input", () => { S.f[key] = i.value; changed(); }); l.appendChild(i); if (o.hint) l.appendChild(el("p", "pk__hint", o.hint)); return l; }
function section(title, open = true) { const d = el("details"); d.open = open; d.appendChild(el("summary", "", title)); const b = el("div", "pk__body"); d.appendChild(b); $("form").appendChild(d); return b; }
function buildForm() {
  const f = $("form"); f.textContent = ""; const id = S.f.lang === "id";
  const d0 = section("The deck"); const box = el("div", `pn__deck${S.deck ? " is-on" : ""}`);
  box.appendChild(el("b", "", S.deck ? S.file : "No deck open")); box.appendChild(el("span", "", S.deck ? `${S.deck.slides.length} pages · ${S.story.length} titles read · ${S.cands.length} possible observations` : "Open the company's public deck as published (PowerPoint or PDF). It is read on this computer and not kept."));
  const ob = el("button", "btn", S.deck ? "Open another" : "Open deck"); ob.type = "button"; ob.addEventListener("click", () => $("file").click()); box.appendChild(ob); d0.appendChild(box);
  const d1 = section("The company");
  const list = accounts(); if (list.length) { const l = el("label", "field"); l.appendChild(el("span", "", "From your pipeline")); const sel = el("select"); sel.appendChild(Object.assign(el("option", "", "—"), { value: "" })); for (const a of [...list].sort((x, y) => x.company.localeCompare(y.company))) sel.appendChild(Object.assign(el("option", "", `${a.company}${a.code ? ` (${a.code})` : ""}`), { value: a.id })); sel.value = S.f.account || "";
    sel.addEventListener("change", () => { S.f.account = sel.value; const a = acct(); if (a) Object.assign(S.f, { company: a.company, recipient: a.contact || "", role: a.role || "" }); buildForm(); changed(); }); l.appendChild(sel); d1.appendChild(l); }
  d1.appendChild(field("Company", "company", { ph: "PT Contoh Tbk" }));
  const r = el("div", "pk__row"); r.appendChild(field("To", "recipient", { ph: "Name" })); r.appendChild(field("Role", "role", { ph: id ? "Sekretaris Perusahaan" : "Corporate Secretary" })); d1.appendChild(r);
  d1.appendChild(field("Which deck", "deck", { ph: id ? "presentasi public expose 2026" : "public expose presentation of 2026" }));
  d1.appendChild(field("Where and when it was published (optional)", "where", { ph: id ? "di situs BEI, 12 September 2026" : "on the IDX website, 12 September 2026" }));
  const seg = el("div", "seg"); for (const [v, t] of [["en", "English"], ["id", "Bahasa Indonesia"]]) { const b = el("button", S.f.lang === v ? "is-on" : "", t); b.type = "button"; b.addEventListener("click", () => { S.f.lang = v; buildForm(); changed(); }); seg.appendChild(b); }
  const lf = el("label", "field"); lf.appendChild(el("span", "", "Language of the note")); lf.appendChild(seg); d1.appendChild(lf);
  if (acct()) { const w = nextOpening(acct(), today(), leadWeeks()); const c = el("label", "check"); const i = el("input"); i.type = "checkbox"; i.checked = S.f.timing; i.addEventListener("change", () => { S.f.timing = i.checked; changed(); }); c.appendChild(i); c.appendChild(el("span", "", w ? `Mention the timing: ${w.moment}, due by ${w.date} (indicative)` : "Mention the timing (no window found)")); d1.appendChild(c); }
  const d2 = section(`Observations (${S.on.size} of at most 3)`);
  if (!S.cands.length) d2.appendChild(el("p", "pk__hint", S.deck ? "The structural checks found nothing to say about this deck. That is worth knowing: it may not need us." : "Open the deck to see what the note could say."));
  for (const c of S.cands) { const k = c.code + c.pages.join(), on = S.on.has(k), e = S.edits[k] || (S.edits[k] = {}), L = S.f.lang;
    const wrap = el("div", `pn__obs${on ? "" : " is-off"}`); const lab = el("label", "check"); const cb = el("input"); cb.type = "checkbox"; cb.checked = on;
    cb.addEventListener("change", () => { if (cb.checked) S.on.add(k); else S.on.delete(k); S.checked = false; buildForm(); changed(); }); lab.appendChild(cb); lab.appendChild(el("b", "", (e.headline && e.headline[L]) || c.headline[L])); lab.appendChild(el("span", "pn__code", c.pages.length ? `p. ${c.pages.slice(0, 6).join(", ")}${c.pages.length > 6 ? "…" : ""}` : "")); wrap.appendChild(lab);
    for (const [key, label, rows] of [["headline", "Headline", 1], ["text", "Text", 4]]) { const l = el("label", "field"); l.appendChild(el("span", "", label)); const t = el("textarea"); t.rows = rows; t.value = (e[key] && e[key][L]) || c[key][L];
      t.addEventListener("input", () => { e[key] = { ...(e[key] || {}), [L]: t.value }; S.checked = false; $("confirm").checked = false; changed(); }); l.appendChild(t); wrap.appendChild(l); }
    d2.appendChild(wrap); }
  const d3 = section("Wording (optional)", false);
  d3.appendChild(field("Opening", "opening", { area: 4, hint: "Leave empty for the standard opening, in the note's language." }));
  d3.appendChild(field("How we could help", "help", { area: 4, hint: "Leave empty for the standard Deck Audit paragraph." }));
  const d4 = section("From"); const r2 = el("div", "pk__row"); r2.appendChild(field("Name", "sender")); r2.appendChild(field("Title", "senderTitle")); d4.appendChild(r2); d4.appendChild(field("Email", "senderEmail", { type: "email" }));
  const conf = el("label", "check pn__confirm"); const ci = el("input"); ci.type = "checkbox"; ci.id = "confirm"; ci.checked = S.checked; ci.addEventListener("change", () => { S.checked = ci.checked; changed(); }); conf.appendChild(ci);
  conf.appendChild(el("span", "", "I have opened the deck and checked each observation against the page it cites. The checks are automatic; a wrong observation sent to a listed company costs more than no note at all.")); f.appendChild(conf);
}

/* ---------- deck ---------- */
async function openDeck(file) {
  $("doc-meta").textContent = `Reading ${file.name}…`;
  try { const deck = /\.pdf$/i.test(file.name) ? await readPdf(file, () => {}, { render: false }) : await readPptx(file);
    const result = audit(deck, {}); Object.assign(S, { deck, result, file: file.name, story: storyline(deck), cands: candidates(deck, result), edits: {}, checked: false });
    S.on = new Set(S.cands.slice(0, 3).map((c) => c.code + c.pages.join()));
    if (!S.f.deck) S.f.deck = "";
    buildForm(); changed(); toast(`${deck.slides.length} pages read. ${S.cands.length ? `${Math.min(3, S.cands.length)} observation${S.cands.length > 1 ? "s" : ""} chosen; check each against the deck.` : "Nothing to observe."}`);
  } catch (e) { toast("The deck could not be read. Try the other format (PowerPoint or PDF).", "error"); $("doc-meta").textContent = ""; }
}

/* ---------- note ---------- */
let timer = 0;
function changed() { write("prospect:fields", S.f); clearTimeout(timer); timer = setTimeout(render, 200); }
function render() {
  const pr = problems(fields(), S.story, obsChosen(), S.checked), list = $("problems"); list.textContent = "";
  for (const x of pr) list.appendChild(el("li", x.level === "error" ? "is-error" : "", x.text)); if (!pr.length) list.appendChild(el("li", "is-ok", "Ready. Read it once more as the company will."));
  const blocked = pr.some((x) => x.level === "error"); for (const id of ["btn-html", "btn-docx", "btn-text"]) $(id).disabled = blocked;
  $("preview").srcdoc = S.deck ? noteHtml(blocks(), S.f.lang) : "<p style='font:14px system-ui;color:#6B6862;padding:24px'>Open the company's public deck to draft the note.</p>";
  if (S.deck) $("doc-meta").textContent = `${S.file} · ${S.f.lang === "id" ? "Bahasa Indonesia" : "English"}`;
  document.documentElement.dataset.rendered = String(Date.now());
}
const stem = () => `${(S.f.company || "Company").replace(/[\\/:*?"<>|]+/g, " ").trim()} - note ${today()}${S.f.lang === "id" ? " (ID)" : ""}`;
function logIt(what) { const all = accounts(), a = all.find((x) => x.id === S.f.account); if (!a) return; a.log = a.log || []; if (!a.log.some((l) => l.date === today() && /^Prospect note/.test(l.text))) { a.log.push({ date: today(), text: `Prospect note prepared (${what}): ${obsChosen().map((o) => o.headline.en).join("; ").slice(0, 160)}` }); a.updated = new Date().toISOString(); write("pipeline:accounts", all); const st = read("pipeline:settings", {}); st.changedSinceBackup = true; write("pipeline:settings", st); } }

function start() {
  $("btn-open").addEventListener("click", () => $("file").click());
  $("file").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) openDeck(f); });
  $("btn-html").addEventListener("click", () => { download(new Blob([noteHtml(blocks(), S.f.lang)], { type: "text/html" }), `${stem()}.html`); logIt("page"); toast("Note saved. Open it and print to PDF."); });
  $("btn-docx").addEventListener("click", async () => { if (!window.JSZip) return toast("The Word library did not load.", "error"); download(await noteDocx(blocks(), window.JSZip, S.f.lang).generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), `${stem()}.docx`); logIt("Word"); toast("Word file saved."); });
  $("btn-text").addEventListener("click", async () => { const t = noteText(blocks()); try { await navigator.clipboard.writeText(t); toast("Copied. Paste it into an email."); } catch (e) { download(new Blob([t], { type: "text/plain" }), `${stem()}.txt`); toast("Saved as a text file (the clipboard was not available)."); } logIt("email text"); });
  buildForm(); render();
  window.__prospect = { S, openDeck, blocks, render, buildForm };
  document.documentElement.dataset.ready = "1";
}
if (window.JSZip) start(); else window.addEventListener("load", start);
