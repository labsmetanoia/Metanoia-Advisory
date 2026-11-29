// Carousel — the screen: pages on the left, the drawn pages on the right, PDF and pictures out. Kept in this browser.
import { fromNote, problems, words } from "./model.js";
import { drawPage, W, H } from "./render.js";
import { jpegPdf } from "./pdf.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function toast(msg, kind = "") { const t = el("div", `toast${kind ? ` toast--${kind}` : ""}`, msg); $("toasts").appendChild(t); setTimeout(() => t.remove(), kind === "error" ? 7000 : 3800); }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
const SWIPE = { en: "Swipe →", id: "Geser →" };

const blank = () => ({ en: [], id: [] });
const S = { lang: "en", sets: blank(), source: null, ...read("carousel:state", {}) };
const pages = () => S.sets[S.lang] || (S.sets[S.lang] = []);
const save = () => write("carousel:state", { lang: S.lang, sets: S.sets, source: S.source });
const carousel = () => ({ lang: S.lang, slides: pages() });

/* ---------- form ---------- */
function buildForm() {
  const f = $("form"); f.textContent = "";
  const seg = el("div", "seg"); for (const [v, t] of [["en", "English"], ["id", "Bahasa Indonesia"]]) { const b = el("button", S.lang === v ? "is-on" : "", t); b.type = "button"; b.addEventListener("click", () => switchLang(v)); seg.appendChild(b); }
  const lf = el("label", "field"); lf.appendChild(el("span", "", "Language")); lf.appendChild(seg); f.appendChild(lf);
  if (!pages().length) { const d = el("div", "car__start"); d.appendChild(el("p", "", "Start from a note on the website: Import note drafts a cover, one page per section and a closing page with the link. Or start blank.")); const b = el("button", "btn", "Start blank"); b.type = "button"; b.addEventListener("click", () => { S.sets[S.lang] = fromNote("# \n\n## \n", S.lang).slides.map((p) => ({ ...p, headline: p.type === "end" ? p.headline : "" })); changed(true); }); d.appendChild(b); f.appendChild(d); return; }
  pages().forEach((p, i) => {
    const d = el("details"); d.open = i < 2; const sum = el("summary"); sum.appendChild(el("span", "", `${i + 1}. ${p.type === "cover" ? "Cover" : p.type === "end" ? "Closing page" : "Page"}`)); sum.appendChild(el("small", "", p.headline ? p.headline.slice(0, 40) + (p.headline.length > 40 ? "…" : "") : "(no headline)")); d.appendChild(sum);
    const b = el("div", "pk__body");
    const field = (label, key, o = {}) => { const l = el("label", "field"); const sp = el("span", "", label); l.appendChild(sp); const inp = el(o.area ? "textarea" : "input"); if (o.area) inp.rows = o.area; else inp.type = "text"; inp.value = p[key] || ""; if (o.ph) inp.placeholder = o.ph;
      const count = o.count ? el("small", "car__count") : null; const upd = () => { if (count) count.textContent = `${words(inp.value)} words`; }; upd();
      inp.addEventListener("input", () => { p[key] = inp.value; upd(); changed(); }); l.appendChild(inp); if (count) l.appendChild(count); b.appendChild(l); };
    if (p.type === "cover") field("Label", "kicker", { ph: "Note" });
    if (p.type === "content") field("Big figure (optional)", "figure", { ph: "3 of 5" });
    field(p.type === "content" ? "Headline: the conclusion" : "Headline", "headline", { area: 2, count: true });
    field(p.type === "end" ? "Links and next step" : "Text", "body", { area: p.type === "end" ? 5 : 4, count: true });
    const tools = el("div", "car__tools"); const btn = (t, fn, dis) => { const x = el("button", "pk__del", t); x.type = "button"; x.disabled = dis; x.addEventListener("click", fn); tools.appendChild(x); };
    btn("Move up", () => { const a = pages(); [a[i - 1], a[i]] = [a[i], a[i - 1]]; changed(true); }, i <= 1 || p.type !== "content");
    btn("Move down", () => { const a = pages(); [a[i + 1], a[i]] = [a[i], a[i + 1]]; changed(true); }, p.type !== "content" || pages()[i + 1]?.type !== "content");
    if (p.type === "content") btn("Remove", () => { pages().splice(i, 1); changed(true); });
    b.appendChild(tools); d.appendChild(b); f.appendChild(d);
  });
  const add = el("button", "btn pk__add", "Add a page"); add.type = "button"; add.addEventListener("click", () => { const a = pages(), at = a.findIndex((x) => x.type === "end"); a.splice(at < 0 ? a.length : at, 0, { type: "content", kicker: "", headline: "", body: "", figure: "" }); changed(true); }); f.appendChild(add);
  const clear = el("button", "pk__del", "Clear this language"); clear.type = "button"; clear.addEventListener("click", () => { if (confirm("Remove every page in this language?")) { S.sets[S.lang] = []; changed(true); } }); f.appendChild(clear);
}
function switchLang(v) { S.lang = v; if (!pages().length && S.source) S.sets[v] = fromNote(S.source, v).slides; changed(true); }

/* ---------- pages ---------- */
let timer = 0, fontsReady = null;
const fonts = () => (fontsReady ||= Promise.all(["500 40px Fraunces", "400 30px Inter", "500 22px Inter", "600 22px Inter"].map((f) => document.fonts.load(f))).catch(() => {}));
function changed(rebuild = false) { save(); if (rebuild) buildForm(); clearTimeout(timer); timer = setTimeout(render, rebuild ? 0 : 250); }
async function render() {
  await fonts(); const ps = pages(), grid = $("grid"); grid.textContent = "";
  ps.forEach((p, i) => { const fig = el("figure", "car__page"); const cv = el("canvas"); cv.width = W; cv.height = H; drawPage(cv.getContext("2d"), p, i, ps.length, { swipe: SWIPE[S.lang] }); fig.appendChild(cv); fig.appendChild(el("figcaption", "", `${i + 1}`)); if (p.overflow) fig.classList.add("is-bad"); grid.appendChild(fig); });
  const pr = problems(carousel()), list = $("problems"); list.textContent = ""; for (const x of pr) list.appendChild(el("li", x.level === "error" ? "is-error" : "", x.text)); if (ps.length && !pr.length) list.appendChild(el("li", "is-ok", "Ready to post."));
  const blocked = !ps.length || pr.some((x) => x.level === "error"); $("btn-pdf").disabled = blocked; $("btn-png").disabled = blocked;
  $("doc-meta").textContent = ps.length ? `${ps.length} pages · ${S.lang === "id" ? "Bahasa Indonesia" : "English"}` : "";
  document.documentElement.dataset.rendered = String(Date.now());
}

/* ---------- export ---------- */
const stem = () => { const h = (pages()[0]?.headline || "Carousel").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60); return `${h} (${S.lang.toUpperCase()})`; };
async function canvases(scale) { await fonts(); const ps = pages(); return ps.map((p, i) => { const cv = document.createElement("canvas"); cv.width = W * scale; cv.height = H * scale; const x = cv.getContext("2d"); x.scale(scale, scale); drawPage(x, p, i, ps.length, { swipe: SWIPE[S.lang] }); return cv; }); }
const blob = (cv, type, q) => new Promise((res) => cv.toBlob(res, type, q));
async function exportPdf() {
  const cvs = await canvases(2), list = [];
  for (const cv of cvs) list.push({ jpeg: new Uint8Array(await (await blob(cv, "image/jpeg", 0.9)).arrayBuffer()), width: cv.width, height: cv.height });
  const bytes = jpegPdf(list, { title: pages()[0]?.headline || "Carousel", author: "Metanoia Advisory" });
  download(new Blob([bytes], { type: "application/pdf" }), `${stem()}.pdf`); toast(`PDF saved: ${list.length} pages. On LinkedIn, start a post, choose Add a document, and give it a title.`);
  return bytes;
}
async function exportPng() {
  if (!window.JSZip) { toast("The ZIP library did not load.", "error"); return; }
  const cvs = await canvases(1), z = new window.JSZip();
  for (const [i, cv] of cvs.entries()) z.file(`${String(i + 1).padStart(2, "0")}.png`, await blob(cv, "image/png"));
  download(await z.generateAsync({ type: "blob" }), `${stem()} - pictures.zip`); toast("Pictures saved, 1080 × 1350 each.");
}

/* ---------- import ---------- */
function useSource(src, label) { S.source = src; S.sets = blank(); S.sets[S.lang] = fromNote(src, S.lang).slides; changed(true); toast(`${pages().length} pages drafted from ${label}. Edit each headline so it states the conclusion.`); }
function start() {
  $("btn-import").addEventListener("click", () => { $("paste-text").value = ""; $("paste").showModal(); });
  $("btn-json").addEventListener("click", () => $("file").click());
  $("file").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d.body || !d.title) throw new Error("not a note"); $("paste").close(); if (pages().length && !confirm("Replace the pages here with a draft from this note?")) return; useSource(d, "the note"); } catch (err) { toast("That file is not a note from content/insights/.", "error"); } });
  $("paste-form").addEventListener("submit", (e) => { const t = $("paste-text").value.trim(); if (e.submitter?.value !== "ok") return; if (!t) { e.preventDefault(); return; } if (pages().length && !confirm("Replace the pages here with a draft from this text?")) return; useSource(t, "the text"); });
  $("btn-pdf").addEventListener("click", exportPdf); $("btn-png").addEventListener("click", exportPng);
  buildForm(); render();
  window.__carousel = { S, render, pages, useSource, exportPdf, problems: () => problems(carousel()) };
  document.documentElement.dataset.ready = "1";
}
start();
