// Pipeline — the screen. Companies, contacts and notes are kept in this browser's storage only; backups are files the
// user saves. The reporting calendar of each company comes from the website's disclosure-calendar rules (model.js).
import { STAGES, stageOf, windows, nextWindow, nextOpening, agenda, funnel, accountsFromCsv, accountsCsv, templateCsv, actionsIcs, INDICATIVE, today, recordTouch, cadenceStep, CADENCE_LABEL } from "./model.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function toast(msg, kind = "") { const t = el("div", `toast${kind ? ` toast--${kind}` : ""}`, msg); $("toasts").appendChild(t); setTimeout(() => t.remove(), kind === "error" ? 7000 : 3800); }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("This browser would not save the change. Export a backup now.", "error"); return false; } };
const uid = () => (crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10));
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fmt = (s) => (s ? new Date(`${s}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");

const S = { accounts: read("pipeline:accounts", []), settings: { leadWeeks: 8, targetContacts: "", targetConversations: "", lastBackup: "", changedSinceBackup: false, ...read("pipeline:settings", {}) }, editing: null };
const save = () => { write("pipeline:accounts", S.accounts); write("pipeline:settings", S.settings); };
const changed = () => { S.settings.changedSinceBackup = true; save(); render(); };
const lead = () => Math.min(26, Math.max(1, Number(S.settings.leadWeeks) || 8));

/* ---------- side panel ---------- */
function line(a, text, meta, cls = "") { const b = el("button", `pipe__item ${cls}`); b.type = "button"; b.appendChild(el("b", "", a.company)); b.appendChild(el("span", "", text)); if (meta) b.appendChild(el("small", "", meta)); b.addEventListener("click", () => edit(a.id)); return b; }
function renderSide() {
  const on = today(), g = agenda(S.accounts, on, { leadWeeks: lead() }), box = $("agenda"); box.textContent = "";
  const group = (title, items) => { if (!items.length) return; box.appendChild(el("h3", "", `${title} (${items.length})`)); for (const x of items) box.appendChild(x); };
  group("Overdue", g.overdue.map((a) => line(a, a.nextAction || "Next step", fmt(a.nextDate), "is-late")));
  group("Due in the next seven days", g.due.map((a) => line(a, a.nextAction || "Next step", fmt(a.nextDate))));
  group("Time to approach", g.approach.map(({ a, w }) => line(a, `${w.moment}: ${fmt(w.date)}`, w.approachBy < on ? `Approach now (ideally by ${fmt(w.approachBy)})` : `Approach by ${fmt(w.approachBy)}`)));
  group("No next step set", g.noNext.map((a) => line(a, stageOf(a.stage).label, "Set a next action and date")));
  if (!box.children.length) box.appendChild(el("p", "pk__hint", S.accounts.length ? "Nothing due this week." : "Add companies to see what is due."));
  const f = funnel(S.accounts, on), m = $("month"); m.textContent = ""; const dl = el("dl", "pipe__month");
  const row = (k, v, target) => { dl.appendChild(el("dt", "", k)); const dd = el("dd", "", target ? `${v} of ${target}` : String(v)); if (target) { const bar = el("i"); bar.style.width = `${Math.min(100, Math.round((v / target) * 100))}%`; dd.appendChild(bar); } dl.appendChild(dd); };
  row("Touches logged", f.touches); row("Moved to Contacted", f.contacted, Number(S.settings.targetContacts) || 0); row("Moved to In conversation", f.conversations, Number(S.settings.targetConversations) || 0); row("Proposals sent", f.proposals); row("Won", f.won);
  m.appendChild(dl);
  const st = $("stages"); st.textContent = ""; for (const s of STAGES) { const li = el("li", s.open ? "" : "is-closed"); const b = el("button", "", ""); b.type = "button"; b.appendChild(el("span", "", s.label)); b.appendChild(el("b", "", String(f.counts[s.key]))); b.addEventListener("click", () => { $("f-stage").value = s.key; renderTable(); }); li.appendChild(b); st.appendChild(li); }
  $("indicative").textContent = INDICATIVE ? "Reporting dates are indicative: the rules behind them are still to be checked against the regulations (see the website's disclosure calendar). Confirm a company's own dates before relying on them." : "Reporting dates follow the disclosure calendar's rules; a company may report earlier.";
}

/* ---------- table ---------- */
function renderTable() {
  const on = today(), q = $("q").value.trim().toLowerCase(), fs = $("f-stage").value, sort = $("f-sort").value, t = $("table"); t.textContent = "";
  $("empty").hidden = S.accounts.length > 0; t.hidden = !S.accounts.length; if (!S.accounts.length) return;
  let rows = S.accounts.map((a) => ({ a, w: nextWindow(a, on, lead()) })).filter(({ a }) => (fs === "open" ? stageOf(a.stage).open : fs === "all" ? true : a.stage === fs)
    && (!q || [a.company, a.code, a.contact, a.role, a.sector, a.notes, a.nextAction].join(" ").toLowerCase().includes(q)));
  const key = { next: ({ a }) => a.nextDate || "9999", window: ({ w }) => (w ? w.date : "9999"), company: ({ a }) => a.company.toLowerCase(), updated: ({ a }) => -new Date(a.updated || 0).getTime() }[sort];
  rows.sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : x.a.company.localeCompare(y.a.company)));
  const h = el("tr"); for (const x of ["Company", "Stage", "Next action", "Next window", "Contact"]) h.appendChild(el("th", "", x)); const th = el("thead"); th.appendChild(h); t.appendChild(th);
  const tb = el("tbody");
  for (const { a, w } of rows) { const tr = el("tr"); tr.tabIndex = 0; tr.addEventListener("click", () => edit(a.id)); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") edit(a.id); });
    const c = el("td", "pipe__co"); c.appendChild(el("b", "", a.company)); if (a.code || a.sector) c.appendChild(el("small", "", [a.code, a.sector].filter(Boolean).join(" · "))); tr.appendChild(c);
    const s = el("td"); s.appendChild(el("span", `pipe__stage pipe__stage--${stageOf(a.stage).key}`, stageOf(a.stage).label)); tr.appendChild(s);
    const n = el("td", a.nextDate && a.nextDate < on && stageOf(a.stage).open ? "is-late" : ""); n.appendChild(el("span", "", a.nextAction || (stageOf(a.stage).open ? "—" : ""))); if (a.nextDate) n.appendChild(el("small", "", fmt(a.nextDate))); tr.appendChild(n);
    const wd = el("td"); if (w) { wd.appendChild(el("span", "", w.moment)); wd.appendChild(el("small", "", fmt(w.date))); } tr.appendChild(wd);
    const ct = el("td"); if (a.contact) ct.appendChild(el("span", "", a.contact)); if (a.role) ct.appendChild(el("small", "", a.role)); tr.appendChild(ct);
    tb.appendChild(tr); }
  t.appendChild(tb);
  if (!rows.length) { const tr = el("tr"), td = el("td", "pipe__none", "No company matches."); td.colSpan = 5; tr.appendChild(td); tb.appendChild(tr); }
}
function render() {
  const n = S.accounts.length, open = S.accounts.filter((a) => stageOf(a.stage).open).length;
  $("doc-meta").textContent = n ? `${n} compan${n === 1 ? "y" : "ies"}, ${open} open · ${S.settings.lastBackup ? `backed up ${fmt(S.settings.lastBackup)}${S.settings.changedSinceBackup ? ", changed since" : ""}` : "not backed up yet"}` : "";
  $("doc-meta").classList.toggle("is-warn", Boolean(n && (!S.settings.lastBackup || S.settings.changedSinceBackup)));
  renderSide(); renderTable();
}

/* ---------- editor ---------- */
function field(label, value, o = {}) { const l = el("label", `field${o.cls ? ` ${o.cls}` : ""}`); l.appendChild(el("span", "", label)); let i;
  if (o.options) { i = el("select"); for (const [v, t] of o.options) { const op = el("option", "", t); op.value = v; i.appendChild(op); } i.value = String(value ?? ""); }
  else if (o.area) { i = el("textarea"); i.rows = o.area; i.value = value || ""; } else { i = el("input"); i.type = o.type || "text"; i.value = value || ""; if (o.ph) i.placeholder = o.ph; }
  i.name = o.name; if (o.required) i.required = true; l.appendChild(i); return l; }
function edit(id) {
  const isNew = !id, a = isNew ? { id: uid(), company: "", code: "", sector: "", fyeMonth: 12, contact: "", role: "", email: "", phone: "", source: "", stage: "target", nextAction: "", nextDate: "", value: "", notes: "", log: [] } : structuredClone(S.accounts.find((x) => x.id === id));
  const f = $("edit-form"); f.textContent = ""; f.appendChild(el("h2", "", isNew ? "Add a company" : a.company));
  const r1 = el("div", "pk__row pipe__row3"); r1.appendChild(field("Company", a.company, { name: "company", required: true, ph: "PT Contoh Tbk" })); r1.appendChild(field("Stock code", a.code, { name: "code", ph: "CNTH" })); r1.appendChild(field("Sector", a.sector, { name: "sector" })); f.appendChild(r1);
  const r2 = el("div", "pk__row pipe__row3"); r2.appendChild(field("Financial year ends", a.fyeMonth, { name: "fyeMonth", options: MONTH.map((m, i) => [String(i + 1), m]) })); r2.appendChild(field("Stage", a.stage, { name: "stage", options: STAGES.map((s) => [s.key, s.label]) })); r2.appendChild(field("Value (optional)", a.value, { name: "value", ph: "Rp 45 juta" })); f.appendChild(r2);
  const ws = el("div", "pipe__windows"); const showW = () => { ws.textContent = ""; const list = windows({ fyeMonth: f.elements.fyeMonth.value }, today(), lead()).slice(0, 4); ws.appendChild(el("b", "", "Coming up")); for (const w of list) ws.appendChild(el("span", "", `${w.moment}: ${fmt(w.date)} · approach by ${fmt(w.approachBy)}`)); }; showW(); f.elements.fyeMonth.addEventListener("change", showW); f.appendChild(ws);
  f.appendChild(el("h3", "", "Contact"));
  const r3 = el("div", "pk__row"); r3.appendChild(field("Name", a.contact, { name: "contact" })); r3.appendChild(field("Role", a.role, { name: "role", ph: "Corporate Secretary, Head of IR, CFO" })); f.appendChild(r3);
  const r4 = el("div", "pk__row pipe__row3"); r4.appendChild(field("Email", a.email, { name: "email", type: "email" })); r4.appendChild(field("Phone", a.phone, { name: "phone" })); r4.appendChild(field("How we know them", a.source, { name: "source", ph: "Referral, event, LinkedIn" })); f.appendChild(r4);
  f.appendChild(el("h3", "", "Next step"));
  const r5 = el("div", "pk__row pipe__next"); r5.appendChild(field("Next action", a.nextAction, { name: "nextAction", ph: "Send the public-expose note" })); r5.appendChild(field("By", a.nextDate, { name: "nextDate", type: "date" })); f.appendChild(r5);
  // the outreach cadence: one press records the touch and sets the next follow-up; Save keeps it
  const pending = [], step = cadenceStep(a);
  if (step < 3 && stageOf(a.stage).open && !["conversation", "proposal"].includes(a.stage)) {
    const cb = el("button", "btn pipe__touch", CADENCE_LABEL[step]); cb.type = "button";
    cb.addEventListener("click", () => { const t = recordTouch({ ...a, stage: f.elements.stage.value }, today()); if (!t) return; f.elements.stage.value = t.stage; f.elements.nextAction.value = t.nextAction; f.elements.nextDate.value = t.nextDate; pending.push(t.log); cb.disabled = true; cb.textContent = `${t.log.text}: next ${t.nextDate} (kept when you press Save)`; });
    const hint = el("p", "pk__hint", step === 0 ? "Records the approach and plans a follow-up five working days later." : "Records the follow-up and plans the next one (day 12 after the approach)."); f.appendChild(cb); f.appendChild(hint);
  }
  f.appendChild(field("Notes", a.notes, { name: "notes", area: 2 }));
  f.appendChild(el("h3", "", "Log"));
  const addRow = el("div", "pipe__logadd"); addRow.appendChild(field("Date", today(), { name: "logDate", type: "date" })); addRow.appendChild(field("What happened", "", { name: "logText", ph: "Call with the Corporate Secretary: interested after the AGM" })); f.appendChild(addRow);
  const ul = el("ul", "pipe__log"); for (const l of [...(a.log || [])].sort((x, y) => (y.date || "").localeCompare(x.date || ""))) { const li = el("li"); li.appendChild(el("time", "", fmt(l.date))); li.appendChild(el("span", "", l.text)); ul.appendChild(li); } if (!a.log?.length) ul.appendChild(el("li", "pk__hint", "Nothing logged yet. Stage changes are logged automatically.")); f.appendChild(ul);
  const foot = el("footer"); if (!isNew) { const del = el("button", "btn btn--quiet pipe__del", "Delete"); del.type = "button"; del.addEventListener("click", () => { if (!confirm(`Delete ${a.company} and its log?`)) return; S.accounts = S.accounts.filter((x) => x.id !== a.id); $("edit").close(); changed(); }); foot.appendChild(del); }
  const cancel = el("button", "btn", "Cancel"); cancel.type = "button"; cancel.addEventListener("click", () => $("edit").close()); const ok = el("button", "btn btn--primary", isNew ? "Add" : "Save"); ok.type = "submit"; ok.value = "save"; foot.appendChild(cancel); foot.appendChild(ok); f.appendChild(foot);
  f.onsubmit = (e) => { e.preventDefault(); const v = (k) => (f.elements[k].value || "").trim(); if (!v("company")) { f.elements.company.focus(); return; }
    const now = new Date().toISOString(), log = [...(a.log || [])];
    if (v("stage") !== a.stage || isNew) log.push({ date: today(), text: `Stage: ${stageOf(v("stage")).label}`, stage: v("stage") });
    if (v("logText")) log.push({ date: v("logDate") || today(), text: v("logText") });
    log.push(...pending);
    const out = { ...a, company: v("company"), code: v("code").toUpperCase(), sector: v("sector"), fyeMonth: Number(v("fyeMonth")), contact: v("contact"), role: v("role"), email: v("email"), phone: v("phone"), source: v("source"), stage: v("stage"), nextAction: v("nextAction"), nextDate: v("nextDate"), value: v("value"), notes: v("notes"), log, updated: now, created: a.created || now };
    if (isNew) S.accounts.push(out); else S.accounts = S.accounts.map((x) => (x.id === a.id ? out : x));
    $("edit").close(); changed(); toast(isNew ? `${out.company} added.` : "Saved."); };
  $("edit").showModal(); f.elements.company.focus();
}

/* ---------- import, export, settings ---------- */
function menu(anchor, items) { const m = $("menu"); m.textContent = ""; for (const [t, sub, fn] of items) { const b = el("button", "menu__item"); b.type = "button"; b.appendChild(el("b", "", t)); b.appendChild(el("small", "", sub)); b.addEventListener("click", () => { m.hidden = true; fn(); }); m.appendChild(b); }
  m.hidden = false; const r = anchor.getBoundingClientRect(); m.style.top = `${r.bottom + 6}px`; m.style.left = `${Math.max(8, r.right - m.offsetWidth)}px`; }
document.addEventListener("click", (e) => { if (!$("menu").hidden && !$("menu").contains(e.target) && !["btn-import", "btn-export"].includes(e.target.id)) $("menu").hidden = true; });
let importKind = "csv";
async function importFile(file) {
  const text = await file.text();
  if (importKind === "backup") { let d; try { d = JSON.parse(text); } catch (e) { toast("That file is not a pipeline backup.", "error"); return; }
    if (d.format !== "metanoia-pipeline" || !Array.isArray(d.accounts)) { toast("That file is not a pipeline backup.", "error"); return; }
    if (S.accounts.length && !confirm(`Replace the ${S.accounts.length} companies here with the ${d.accounts.length} in the backup?`)) return;
    S.accounts = d.accounts; S.settings = { ...S.settings, ...(d.settings || {}), lastBackup: S.settings.lastBackup, changedSinceBackup: false }; save(); render(); toast(`Backup restored: ${d.accounts.length} companies.`); return; }
  const { accounts, skipped } = accountsFromCsv(text, uid), have = new Set(S.accounts.map((a) => (a.code || a.company).toLowerCase()));
  const fresh = accounts.filter((a) => { const k = (a.code || a.company).toLowerCase(); if (have.has(k)) return false; have.add(k); return true; }), dup = accounts.length - fresh.length;
  for (const a of fresh) a.log.push({ date: today(), text: `Imported at stage: ${stageOf(a.stage).label}`, stage: a.stage, imported: true });
  S.accounts.push(...fresh); changed();
  toast(`${fresh.length} compan${fresh.length === 1 ? "y" : "ies"} added${dup ? `; ${dup} already here` : ""}${skipped.length ? `; ${skipped.length} line${skipped.length > 1 ? "s" : ""} skipped (${skipped.slice(0, 2).map((s) => `line ${s.line}: ${s.why}`).join("; ")})` : ""}.`, skipped.length && !fresh.length ? "error" : "");
}
function backup() { const stamp = today(); S.settings.lastBackup = stamp; S.settings.changedSinceBackup = false; save();
  download(new Blob([JSON.stringify({ format: "metanoia-pipeline", version: 1, saved: new Date().toISOString(), settings: { leadWeeks: S.settings.leadWeeks, targetContacts: S.settings.targetContacts, targetConversations: S.settings.targetConversations }, accounts: S.accounts }, null, 2)], { type: "application/json" }), `Pipeline backup ${stamp}.json`);
  render(); toast("Backup saved. It holds contact details: keep it on the firm's drive."); }
function settings() { const f = $("settings-form"); f.textContent = ""; f.appendChild(el("h2", "", "Settings"));
  f.appendChild(field("Lead time: weeks before a deadline to get in touch", S.settings.leadWeeks, { name: "leadWeeks", type: "number" }));
  f.appendChild(el("p", "pk__hint", "Decks for results and the AGM are written weeks before they are due. Eight weeks is a starting point."));
  f.appendChild(el("h3", "", "Monthly targets (optional)")); const r = el("div", "pk__row"); r.appendChild(field("Companies moved to Contacted", S.settings.targetContacts, { name: "targetContacts", type: "number" })); r.appendChild(field("Moved to In conversation", S.settings.targetConversations, { name: "targetConversations", type: "number" })); f.appendChild(r);
  const foot = el("footer"), c = el("button", "btn", "Cancel"); c.type = "button"; c.addEventListener("click", () => $("settings").close()); const ok = el("button", "btn btn--primary", "Save"); ok.type = "submit"; foot.appendChild(c); foot.appendChild(ok); f.appendChild(foot);
  f.onsubmit = (e) => { e.preventDefault(); for (const k of ["leadWeeks", "targetContacts", "targetConversations"]) S.settings[k] = f.elements[k].value.trim(); S.settings.leadWeeks = String(lead()); save(); render(); $("settings").close(); };
  $("settings").showModal(); }

function start() {
  const fs = $("f-stage"); for (const [v, t] of [["open", "Open stages"], ["all", "All stages"], ...STAGES.map((s) => [s.key, s.label])]) { const o = el("option", "", t); o.value = v; fs.appendChild(o); }
  for (const id of ["q", "f-stage", "f-sort"]) $(id).addEventListener(id === "q" ? "input" : "change", renderTable);
  $("btn-add").addEventListener("click", () => edit(null)); $("btn-add2").addEventListener("click", () => edit(null));
  $("btn-template").addEventListener("click", () => download(new Blob(["﻿" + templateCsv()], { type: "text/csv" }), "Pipeline template.csv"));
  $("btn-settings").addEventListener("click", settings);
  $("btn-import").addEventListener("click", (e) => menu(e.currentTarget, [
    ["Companies from a spreadsheet (CSV)", "A header row with at least Company; Code, Year end month, Contact, Role, Email, Stage, Next action, Next date are read when present", () => { importKind = "csv"; $("file").accept = ".csv,.txt"; $("file").click(); }],
    ["Restore a backup", "Replaces what is here with a backup file saved from this screen", () => { importKind = "backup"; $("file").accept = ".json"; $("file").click(); }],
    ["Spreadsheet template", "An empty CSV with the columns this screen reads", () => download(new Blob(["﻿" + templateCsv()], { type: "text/csv" }), "Pipeline template.csv")]]));
  $("btn-export").addEventListener("click", (e) => menu(e.currentTarget, [
    ["Backup", "Everything, to restore on this or another computer", backup],
    ["Spreadsheet (CSV)", "One row per company with its next window", () => download(new Blob(["﻿" + accountsCsv(S.accounts, today(), lead())], { type: "text/csv" }), `Pipeline ${today()}.csv`)],
    ["Calendar of next actions (.ics)", "One all-day event per open company with a next-action date", () => download(new Blob([actionsIcs(S.accounts)], { type: "text/calendar" }), `Pipeline next actions ${today()}.ics`)]]));
  $("file").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) importFile(f); });
  render(); window.__pipeline = { S, render, edit, importFile: (text, kind = "csv") => { importKind = kind; return importFile(new File([text], kind === "csv" ? "x.csv" : "x.json")); } };
  document.documentElement.dataset.ready = "1";
}
start();
