// Deals — the screen. Deals, their registers and notes are kept in this browser's storage only; backups are files the
// user saves. The rules (gates, fit scores, the price range, the data request list) are in model.js.
import { KINDS, PARTY, DEAL_STAGES, dealStage, STATUSES, statusOf, PARTY_TYPES, CHECKS, requiredChecks, blockers, CRITERIA, weightsOf, fitScore, ranked, registerSummary,
  RANGE_NOTE, METRICS, priceRange, DRL, DRL_STATUS, drlProgress, agenda, newDeal, newParty, partiesCsv, drlCsv, drlHtml, AI_RULES, today } from "./model.js";
import { money, parseAmount } from "../proposals/words.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function toast(msg, kind = "") { const t = el("div", `toast${kind ? ` toast--${kind}` : ""}`, msg); $("toasts").appendChild(t); setTimeout(() => t.remove(), kind === "error" ? 9000 : 3800); }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("This browser would not save the change. Export a backup now.", "error"); return false; } };
const uid = () => (crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10));
const fmt = (s) => (s ? new Date(`${s}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");
const rp = (v) => money(Math.round(Number(v) || 0), "IDR", "en");
const safeName = (s) => String(s || "Deal").replace(/[\\/:*?"<>|]+/g, " ").trim();

const S = { deals: read("deals:deals", []), settings: { lastBackup: "", changedSinceBackup: false, ...read("deals:settings", {}) }, current: read("deals:current", ""), tab: "overview" };
const save = () => { write("deals:deals", S.deals); write("deals:settings", S.settings); write("deals:current", S.current); };
const changed = (redraw = true) => { S.settings.changedSinceBackup = true; save(); if (redraw) render(); else { renderSide(); renderMeta(); } };
const deal = () => S.deals.find((d) => d.id === S.current) || null;
const log = (d, text) => { d.log = d.log || []; d.log.push({ date: today(), text }); };

/* ---------- form pieces ---------- */
function field(label, input, hint) { const f = el("label", "field"); f.appendChild(el("span", "", label)); f.appendChild(input); if (hint) f.appendChild(el("p", "pk__hint", hint)); return f; }
function input(get, set, o = {}) { const i = el(o.area ? "textarea" : "input"); if (!o.area) i.type = o.type || "text"; if (o.area) i.rows = o.area; if (o.ph) i.placeholder = o.ph; i.value = get() ?? ""; i.addEventListener(o.type === "date" ? "change" : "input", () => set(o.type === "number" ? Number(i.value) : i.value)); return i; }
function select(options, get, set) { const s = el("select"); for (const [v, t] of options) { const o = el("option", "", t); o.value = v; s.appendChild(o); } s.value = String(get() ?? ""); s.addEventListener("change", () => set(s.value, s)); return s; }
// an amount in rupiah; a leading minus makes it negative (net cash, a deduction)
function amount(get, set, ph) { const i = el("input"); i.type = "text"; if (ph) i.placeholder = ph; const show = () => { const v = Number(get()) || 0; i.value = v ? `${v < 0 ? "-" : ""}${rp(Math.abs(v)).replace(/^\S+\s/, "")}` : ""; }; show(); i.addEventListener("input", () => set(parseAmount(i.value) * (/^\s*[-−]/.test(i.value) ? -1 : 1))); i.addEventListener("blur", show); return i; }
function row(...kids) { const r = el("div", "pk__row"); for (const k of kids) r.appendChild(k); return r; }

/* ---------- side panel ---------- */
function renderSide() {
  const box = $("deals"); box.textContent = "";
  const sorted = [...S.deals].sort((a, b) => Number(dealStage(b.stage).open) - Number(dealStage(a.stage).open) || (a.name || "").localeCompare(b.name || ""));
  for (const d of sorted) { const b = el("button", `pipe__item${d.id === S.current ? " is-on" : ""}`); b.type = "button"; b.appendChild(el("b", "", d.name || "Untitled deal")); b.appendChild(el("span", "", `${KINDS[d.kind]} · ${dealStage(d.stage).label}`)); const rs = registerSummary(d); b.appendChild(el("small", "", `${rs.live} live ${PARTY[d.kind].many.toLowerCase()} · data ${drlProgress(d).pct}%`)); b.addEventListener("click", () => { S.current = d.id; save(); render(); }); box.appendChild(b); }
  if (!S.deals.length) box.appendChild(el("p", "pk__hint", "No deals yet."));
  const g = agenda(S.deals, today()), ag = $("agenda"); ag.textContent = "";
  const line = (x, cls) => { const b = el("button", `pipe__item ${cls || ""}`); b.type = "button"; b.appendChild(el("b", "", x.deal.name || "Untitled deal")); b.appendChild(el("span", "", x.who ? `${x.who.name}: ${x.text}` : x.text)); b.appendChild(el("small", "", fmt(x.date))); b.addEventListener("click", () => { S.current = x.deal.id; S.tab = x.who ? "parties" : "overview"; save(); render(); }); return b; };
  const group = (title, xs, cls) => { if (!xs.length) return; ag.appendChild(el("h3", "", `${title} (${xs.length})`)); for (const x of xs) ag.appendChild(line(x, cls)); };
  group("Overdue", g.overdue, "is-late"); group("Next seven days", g.due);
  if (g.breaches.length) { ag.appendChild(el("h3", "", `Past a gate without its checks (${g.breaches.length})`)); for (const x of g.breaches) ag.appendChild(line({ deal: x.deal, who: { name: x.name }, text: "record the approval, NDA or checks", date: today() }, "is-late")); }
  if (!ag.childNodes.length) ag.appendChild(el("p", "pk__hint", "Nothing due. Give each deal and each live party a next action and a date."));
}
function renderMeta() {
  const n = S.deals.length, open = S.deals.filter((d) => dealStage(d.stage).open).length;
  $("doc-meta").textContent = n ? `${n} deal${n === 1 ? "" : "s"}, ${open} open · ${S.settings.lastBackup ? `backed up ${fmt(S.settings.lastBackup)}${S.settings.changedSinceBackup ? ", changed since" : ""}` : "not backed up yet"}` : "";
  $("doc-meta").classList.toggle("is-warn", Boolean(n && (!S.settings.lastBackup || S.settings.changedSinceBackup)));
}

/* ---------- the deal ---------- */
function render() {
  renderSide(); renderMeta();
  const d = deal(), box = $("deal"); box.textContent = ""; $("empty").hidden = Boolean(d); box.hidden = !d; if (!d) return;
  const head = el("div", "deal__head"); head.appendChild(el("h1", "", d.name || "Untitled deal")); head.appendChild(el("span", `pipe__stage deal__stage--${dealStage(d.stage).open ? "open" : "closed"}`, `${KINDS[d.kind]} · ${dealStage(d.stage).label}`)); box.appendChild(head);
  const rs = registerSummary(d), pr = drlProgress(d), tabs = el("div", "deal__tabs"); tabs.setAttribute("role", "tablist");
  for (const [k, t] of [["overview", "Overview"], ["parties", `${PARTY[d.kind].many} (${rs.live})`], ["price", "Price range"], ["drl", `Data request (${pr.pct}%)`]]) { const b = el("button", S.tab === k ? "is-on" : "", t); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(S.tab === k)); b.dataset.tab = k; b.addEventListener("click", () => { S.tab = k; render(); }); tabs.appendChild(b); }
  box.appendChild(tabs);
  const body = el("div", "deal__body"); box.appendChild(body);
  ({ overview, parties, price, drl })[S.tab]?.(d, body);
}

function overview(d, b) {
  const set = (k) => (v) => { d[k] = v; changed(false); if (k === "name") { b.closest("#deal").querySelector(".deal__head h1").textContent = v || "Untitled deal"; } };
  b.appendChild(row(field("Code name", input(() => d.name, set("name"), { ph: "Project Kenari" }), "Use a code name: it appears on exports and in file names."), field("Kind", select(Object.entries(KINDS), () => d.kind, (v) => { d.kind = v; changed(); }))));
  b.appendChild(row(field("Client", input(() => d.client, set("client"), { ph: "PT …" })), field("Proposal reference", input(() => d.proposalRef, set("proposalRef"), { ph: "MA/P/2027/07/001" }))));
  b.appendChild(row(field("Stage", select(DEAL_STAGES.map((s) => [s.key, s.label]), () => d.stage, (v) => { log(d, `Stage: ${dealStage(v).label}`); d.stage = v; changed(); })), field("Opened", input(() => d.opened, set("opened"), { type: "date" }))));
  const nx = row(field("Next action", input(() => d.nextAction, set("nextAction"), { ph: "Send the process letter to the approved buyers" })), field("By", input(() => d.nextDate, set("nextDate"), { type: "date" }))); nx.classList.add("pipe__next"); b.appendChild(nx);
  b.appendChild(field("Notes", input(() => d.notes, set("notes"), { area: 3 })));
  b.appendChild(el("h3", "", "Log"));
  const add = el("div", "pipe__logadd"), ld = input(() => today(), () => {}, { type: "date" }), lt = input(() => "", () => {}, { ph: "Call with the shareholders: agreed the buyer list" }), go = el("button", "btn", "Add"); go.type = "button";
  go.addEventListener("click", () => { if (!lt.value.trim()) return; d.log = d.log || []; d.log.push({ date: ld.value || today(), text: lt.value.trim() }); changed(); });
  add.appendChild(field("Date", ld)); add.appendChild(field("What happened", lt)); add.appendChild(go); b.appendChild(add);
  const ul = el("ul", "pipe__log"); for (const l of [...(d.log || [])].sort((x, y) => (y.date || "").localeCompare(x.date || ""))) { const li = el("li"); li.appendChild(el("time", "", fmt(l.date))); li.appendChild(el("span", "", l.text)); ul.appendChild(li); } if (!d.log?.length) ul.appendChild(el("li", "pk__hint", "Nothing logged yet.")); b.appendChild(ul);
  const del = el("button", "btn btn--quiet pipe__del", "Delete this deal"); del.type = "button"; del.addEventListener("click", () => { if (!confirm(`Delete ${d.name || "this deal"}, its register and its log?`)) return; S.deals = S.deals.filter((x) => x.id !== d.id); S.current = S.deals[0]?.id || ""; changed(); }); b.appendChild(del);
}

function parties(d, b) {
  const one = PARTY[d.kind].one, rs = registerSummary(d), top = el("div", "deal__bar");
  top.appendChild(el("p", "", `${rs.total} on the register, ${rs.live} live. ${STATUSES.filter((s) => rs.by[s.key]).map((s) => `${s.label}: ${rs.by[s.key]}`).join(" · ") || ""}`));
  const add = el("button", "btn btn--primary", `Add a ${one}`); add.type = "button"; add.addEventListener("click", () => editParty(d, null)); top.appendChild(add); b.appendChild(top);
  if (rs.breaches.length) b.appendChild(el("p", "pk__error", `Past a gate without what it asks for: ${rs.breaches.join(", ")}. Record the approval, the NDA and the checks, or move them back.`));
  b.appendChild(el("p", "pk__hint", `Nobody is contacted before the client's written approval is recorded; nobody receives confidential information before an NDA and the checks (${requiredChecks(d.kind).map((c) => c.label.toLowerCase()).join(", ")}). The status list enforces both.`));
  const t = el("table", "pipe__table deal__reg"), thead = el("thead"), hr = el("tr"); for (const h of [one[0].toUpperCase() + one.slice(1), "Fit", "Status", "Approval · NDA · checks", "Next"]) hr.appendChild(el("th", "", h)); thead.appendChild(hr); t.appendChild(thead);
  const tb = el("tbody");
  for (const p of ranked(d)) {
    const tr = el("tr", statusOf(p.status).end ? "is-ended" : ""), c1 = el("td", "pipe__co"), nm = el("button", "deal__link", p.name || "Unnamed"); nm.type = "button"; nm.addEventListener("click", () => editParty(d, p.id)); c1.appendChild(nm); c1.appendChild(el("small", "", [PARTY_TYPES[p.type], p.country].filter(Boolean).join(" · "))); if (p.why) c1.appendChild(el("small", "", p.why)); tr.appendChild(c1);
    const sc = fitScore(d, p); tr.appendChild(el("td", "deal__score", sc == null ? "—" : sc.toFixed(1)));
    const c3 = el("td"); c3.appendChild(select(STATUSES.map((s) => [s.key, s.label]), () => p.status, (v, sel) => { const why = blockers(d, p, v); if (why.length) { sel.value = p.status; toast(why.join(" "), "error"); return; } log(d, `${p.name}: ${statusOf(v).label}`); p.status = v; changed(); })); tr.appendChild(c3);
    const gates = el("td", "deal__gates"), mark = (ok, label) => gates.appendChild(el("span", ok ? "is-ok" : "", `${ok ? "✓" : "·"} ${label}`));
    mark(Boolean(p.approvedOn), "approved"); mark(Boolean(p.ndaOn), "NDA"); for (const c of requiredChecks(d.kind)) mark(Boolean(p.checks?.[c.key]), c.label.toLowerCase()); tr.appendChild(gates);
    const nx = el("td", p.nextDate && p.nextDate < today() && !statusOf(p.status).end ? "is-late" : ""); nx.appendChild(el("span", "", p.nextAction || "—")); if (p.nextDate) nx.appendChild(el("small", "", fmt(p.nextDate))); tr.appendChild(nx);
    tb.appendChild(tr);
  }
  if (!d.parties?.length) { const tr = el("tr"), td = el("td", "pipe__none", `No ${PARTY[d.kind].many.toLowerCase()} yet. Build the longlist from public and purchased sources; say why each one fits.`); td.colSpan = 5; tr.appendChild(td); tb.appendChild(tr); }
  t.appendChild(tb); const wrap = el("div", "pipe__tablewrap deal__tablewrap"); wrap.appendChild(t); b.appendChild(wrap);
  const w = el("details", "deal__weights"); w.appendChild(el("summary", "", "Fit criteria and weights")); const ws = weightsOf(d), grid = el("div", "deal__wgrid");
  for (const c of CRITERIA[d.kind]) { const i = input(() => ws[c.key], (v) => { d.weights = { ...weightsOf(d), [c.key]: Math.max(0, Number(v) || 0) }; changed(false); }, { type: "number" }); i.min = 0; i.max = 10; grid.appendChild(field(c.label, i)); }
  w.appendChild(grid); w.appendChild(el("p", "pk__hint", "Each party scores 1 to 5 on each criterion; the fit score is the weighted average of the criteria scored. A weight of 0 leaves a criterion out.")); b.appendChild(w);
}

function editParty(d, id) {
  const isNew = !id, p = isNew ? newParty(uid()) : structuredClone(d.parties.find((x) => x.id === id)), one = PARTY[d.kind].one, f = $("edit-form"); f.textContent = "";
  p.scores = p.scores || {}; p.checks = p.checks || {};
  f.appendChild(el("h2", "", isNew ? `Add a ${one}` : p.name));
  f.appendChild(row(field("Name", input(() => p.name, (v) => { p.name = v; }, { ph: d.kind === "sell" ? "PT Calon Pembeli Tbk" : "PT Target" })), field("Type", select(Object.entries(PARTY_TYPES), () => p.type, (v) => { p.type = v; })), field("Country", input(() => p.country, (v) => { p.country = v; }))));
  f.appendChild(field("Why it fits", input(() => p.why, (v) => { p.why = v; }, { area: 2, ph: "Owns a distributor in the same channel; said in its annual report it is looking for acquisitions" })));
  f.appendChild(field("Source", input(() => p.source, (v) => { p.source = v; }, { ph: "Annual report 2026, p. 14; company database; referral from …" })));
  f.appendChild(el("h3", "", "Fit (1 = poor, 5 = strong)"));
  const g = el("div", "deal__wgrid"); for (const c of CRITERIA[d.kind]) g.appendChild(field(c.label, select([["", "—"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], () => p.scores[c.key] ?? "", (v) => { if (v) p.scores[c.key] = Number(v); else delete p.scores[c.key]; }))); f.appendChild(g);
  f.appendChild(el("h3", "", "Gates"));
  f.appendChild(row(field("Client's written approval to contact", input(() => p.approvedOn, (v) => { p.approvedOn = v; }, { type: "date" })), field("NDA signed", input(() => p.ndaOn, (v) => { p.ndaOn = v; }, { type: "date" })), field("Checks done on", input(() => p.checkedOn, (v) => { p.checkedOn = v; }, { type: "date" }))));
  for (const c of CHECKS.filter((c) => !c.buyersOnly || d.kind === "sell")) { const l = el("label", "check deal__check"), i = el("input"); i.type = "checkbox"; i.checked = Boolean(p.checks[c.key]); i.addEventListener("change", () => { p.checks[c.key] = i.checked; }); l.appendChild(i); const s = el("span"); s.appendChild(el("b", "", c.label + (c.optional ? " (optional)" : ""))); s.appendChild(el("small", "", ` ${c.hint}`)); l.appendChild(s); f.appendChild(l); }
  f.appendChild(el("h3", "", "Next step"));
  const nx = row(field("Next action", input(() => p.nextAction, (v) => { p.nextAction = v; })), field("By", input(() => p.nextDate, (v) => { p.nextDate = v; }, { type: "date" }))); nx.classList.add("pipe__next"); f.appendChild(nx);
  f.appendChild(field("Notes", input(() => p.notes, (v) => { p.notes = v; }, { area: 2 })));
  const foot = el("footer");
  if (!isNew) { const del = el("button", "btn btn--quiet pipe__del", "Remove"); del.type = "button"; del.addEventListener("click", () => { if (!confirm(`Remove ${p.name} from the register?`)) return; d.parties = d.parties.filter((x) => x.id !== p.id); log(d, `${p.name}: removed from the register`); $("edit").close(); changed(); }); foot.appendChild(del); }
  const cancel = el("button", "btn", "Cancel"); cancel.type = "button"; cancel.addEventListener("click", () => $("edit").close()); const ok = el("button", "btn btn--primary", isNew ? "Add" : "Save"); ok.type = "submit"; foot.appendChild(cancel); foot.appendChild(ok); f.appendChild(foot);
  f.onsubmit = (e) => { e.preventDefault(); p.name = p.name.trim(); if (!p.name) { toast(`Give the ${one} a name.`, "error"); return; }
    const why = blockers(d, p, p.status); if (why.length && !confirm(`${p.name} is at "${statusOf(p.status).label}" but: ${why.join(" ")}\n\nSave anyway? It will be listed as past a gate until this is fixed.`)) return;
    if (isNew) { d.parties = d.parties || []; d.parties.push(p); log(d, `${p.name}: added to the register`); } else d.parties = d.parties.map((x) => (x.id === p.id ? p : x));
    $("edit").close(); changed(); toast(isNew ? `${p.name} added.` : "Saved."); };
  $("edit").showModal();
}

function price(d, b) {
  const pr = d.price || (d.price = { metric: "ebitda", value: 0, netDebt: 0, other: 0, comps: [] }), out = el("div", "deal__range");
  const upd = () => { changed(false); showRange(); };
  b.appendChild(row(field("Metric", select(Object.entries(METRICS), () => pr.metric, (v) => { pr.metric = v; upd(); })), field("Normalised value (Rp)", amount(() => pr.value, (v) => { pr.value = v; upd(); }), "From the normalised financials, for the year the multiples refer to."),
    field("Net debt (Rp)", amount(() => pr.netDebt, (v) => { pr.netDebt = v; upd(); }), "Debt less cash; net cash is negative (type a minus sign first)."), field("Other adjustments to equity (Rp)", amount(() => pr.other, (v) => { pr.other = v; upd(); }), "Surplus assets, debt-like items. Optional.")));
  b.appendChild(el("h3", "", "Comparables"));
  const t = el("table", "pipe__table deal__comps"), hr = el("tr"); for (const h of ["Company or transaction", "Kind", "Multiple (x)", "Source", "As at", ""]) hr.appendChild(el("th", "", h)); const th = el("thead"); th.appendChild(hr); t.appendChild(th);
  const tb = el("tbody"); t.appendChild(tb);
  const draw = () => { tb.textContent = ""; pr.comps.forEach((c, i) => { const tr = el("tr");
    const cell = (node) => { const td = el("td"); td.appendChild(node); tr.appendChild(td); };
    cell(input(() => c.name, (v) => { c.name = v; upd(); })); cell(select([["listed", "Listed peer"], ["transaction", "Precedent transaction"]], () => c.kind || "listed", (v) => { c.kind = v; upd(); }));
    const m = input(() => c.multiple || "", (v) => { c.multiple = Number(String(v).replace(",", ".")) || 0; upd(); }); m.inputMode = "decimal"; cell(m);
    cell(input(() => c.source, (v) => { c.source = v; upd(); }, { ph: "Filing, database or report, with date" })); cell(input(() => c.date, (v) => { c.date = v; upd(); }, { type: "date" }));
    const x = el("button", "btn btn--quiet", "Remove"); x.type = "button"; x.addEventListener("click", () => { pr.comps.splice(i, 1); draw(); upd(); }); cell(x); tb.appendChild(tr); }); };
  draw(); const wrap = el("div", "pipe__tablewrap deal__tablewrap"); wrap.appendChild(t); b.appendChild(wrap);
  const add = el("button", "btn", "Add a comparable"); add.type = "button"; add.addEventListener("click", () => { pr.comps.push({ name: "", kind: "listed", multiple: 0, source: "", date: "" }); draw(); changed(false); }); b.appendChild(add);
  b.appendChild(out);
  function showRange() { const r = priceRange(pr); out.textContent = ""; out.appendChild(el("h3", "", "Indicative price range"));
    if (r.ok) { const dl = el("table", "pipe__table deal__rt"), h = el("tr"); for (const x of ["", "Low (lower quartile)", "Middle (median)", "High (upper quartile)"]) h.appendChild(el("th", "", x)); dl.appendChild(h);
      const line = (label, o, f) => { const tr = el("tr"); tr.appendChild(el("td", "", label)); for (const k of ["low", "mid", "high"]) tr.appendChild(el("td", "deal__n", f(o[k]))); dl.appendChild(tr); };
      line(`Multiple of ${METRICS[pr.metric] || "EBITDA"} (${r.n} comparables)`, r.multiples, (v) => `${v.toFixed(2)}x`); if (r.ev) line("Enterprise value", r.ev, rp); line("Equity value", r.equity, rp); out.appendChild(dl); }
    for (const w of r.warnings) out.appendChild(el("p", "pk__error", w));
    out.appendChild(el("p", "deal__note", RANGE_NOTE.en)); out.appendChild(el("p", "deal__note", RANGE_NOTE.id)); }
  showRange();
}

function drl(d, b) {
  d.drl = d.drl || {}; const pr = drlProgress(d), bar = el("div", "deal__bar");
  bar.appendChild(el("p", "", `${pr.received} received, ${pr.na} not applicable, ${pr.requested} requested and outstanding, ${pr.open} not yet requested (${pr.total} items).`));
  const all = el("button", "btn", "Mark all not-yet-requested as requested"); all.type = "button"; all.addEventListener("click", () => { for (const s of DRL) for (const [k] of s.items) if (!d.drl[k]?.status) d.drl[k] = { status: "requested", date: today() }; log(d, "Data request list sent"); changed(); });
  const ex = el("button", "btn btn--primary", "Data request list (bilingual, to print)"); ex.type = "button"; ex.addEventListener("click", () => exportDrl(d)); bar.appendChild(all); bar.appendChild(ex); b.appendChild(bar);
  const meter = el("div", "deal__meter"); const i = el("i"); i.style.width = `${pr.pct}%`; meter.appendChild(i); b.appendChild(meter);
  for (const s of DRL) { b.appendChild(el("h3", "", `${s.title.en} · ${s.title.id}`)); const ul = el("ul", "deal__drl");
    for (const [k, t] of s.items) { const li = el("li"), st = d.drl[k] || {}; const txt = el("div"); txt.appendChild(el("span", "", t.en)); txt.appendChild(el("small", "", t.id)); li.appendChild(txt);
      li.appendChild(select(Object.entries(DRL_STATUS), () => st.status || "", (v) => { d.drl[k] = v ? { status: v, date: today() } : {}; changed(); })); li.appendChild(el("small", "deal__when", st.date ? fmt(st.date) : "")); ul.appendChild(li); }
    b.appendChild(ul); }
}

/* ---------- import, export ---------- */
function exportDrl(d) { download(new Blob([drlHtml(d)], { type: "text/html" }), `${safeName(d.name)} data request list.html`); toast("Saved. Open it and print to PDF; send it with the data-room link."); }
function menu(anchor, items) { const m = $("menu"); m.textContent = ""; for (const [t, sub, fn, off] of items) { const b = el("button", "menu__item"); b.type = "button"; b.disabled = Boolean(off); b.appendChild(el("b", "", t)); b.appendChild(el("small", "", sub)); b.addEventListener("click", () => { m.hidden = true; fn(); }); m.appendChild(b); }
  m.hidden = false; const r = anchor.getBoundingClientRect(); m.style.top = `${r.bottom + 6}px`; m.style.left = `${Math.max(8, r.right - m.offsetWidth)}px`; }
document.addEventListener("click", (e) => { if (!$("menu").hidden && !$("menu").contains(e.target) && !["btn-import", "btn-export"].includes(e.target.id)) $("menu").hidden = true; });
function backup() { S.settings.lastBackup = today(); S.settings.changedSinceBackup = false; save();
  download(new Blob([JSON.stringify({ format: "metanoia-deals", version: 1, saved: new Date().toISOString(), deals: S.deals }, null, 2)], { type: "application/json" }), `Deals backup ${today()}.json`);
  render(); toast("Backup saved. It holds confidential deal information: keep it in the firm's restricted folder."); }
async function restore(text) { let d; try { d = JSON.parse(text); } catch (e) { toast("That file is not a deals backup.", "error"); return; }
  if (d.format !== "metanoia-deals" || !Array.isArray(d.deals)) { toast("That file is not a deals backup.", "error"); return; }
  if (S.deals.length && !confirm(`Replace the ${S.deals.length} deals here with the ${d.deals.length} in the backup?`)) return;
  S.deals = d.deals; S.current = S.deals[0]?.id || ""; S.settings.changedSinceBackup = false; save(); render(); toast(`Backup restored: ${d.deals.length} deals.`); }
function addDeal() { const d = newDeal(uid(), "sell", today()); d.name = `Project ${S.deals.length + 1}`; log(d, "Deal opened"); S.deals.push(d); S.current = d.id; S.tab = "overview"; changed(); const i = $("deal").querySelector("input"); if (i) { i.focus(); i.select(); } }

function start() {
  const r = $("rules"); for (const x of AI_RULES) r.appendChild(el("li", "", x));
  $("btn-add").addEventListener("click", addDeal); $("btn-add2").addEventListener("click", addDeal);
  $("btn-import").addEventListener("click", (e) => menu(e.currentTarget, [["Restore a backup", "Replaces what is here with a backup file saved from this screen", () => $("file").click()]]));
  $("btn-export").addEventListener("click", (e) => { const d = deal(); menu(e.currentTarget, [
    ["Backup", "Every deal, to restore on this or another computer", backup],
    [`${d ? PARTY[d.kind].many : "Register"} (CSV)`, "This deal's register, ranked by fit, with gates and checks", () => download(new Blob(["﻿" + partiesCsv(d)], { type: "text/csv" }), `${safeName(d.name)} register ${today()}.csv`), !d],
    ["Data request list (to print)", "Both languages side by side, numbered, for the company", () => exportDrl(d), !d],
    ["Data request tracker (CSV)", "Each item with its status and date", () => download(new Blob(["﻿" + drlCsv(d)], { type: "text/csv" }), `${safeName(d.name)} data requests ${today()}.csv`), !d]]); });
  $("file").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) restore(await f.text()); });
  if (!deal() && S.deals.length) S.current = S.deals[0].id;
  render(); window.__deals = { S, render, addDeal, restore, deal };
  document.documentElement.dataset.ready = "1";
}
start();
