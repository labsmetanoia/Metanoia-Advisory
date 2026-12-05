// Business review — the screen. Reads the Pipeline, Proposals and invoice data kept in this browser by the other tabs;
// keeps days logged, payments received and the plan's targets in its own storage.
import { funnel, weeklyTouches, register, revenue, dayRates, followOn, concentration, scorecard, PLAN, OFFER_NAMES, winRates, deliveries, recurring, retainers, workload, yearTrack } from "./model.js";
import { money } from "../proposals/words.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function toast(msg, kind = "") { const t = el("div", `toast${kind ? ` toast--${kind}` : ""}`, msg); $("toasts").appendChild(t); setTimeout(() => t.remove(), kind === "error" ? 7000 : 3800); }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast("This browser would not save the change.", "error"); } };
const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const rp = (v) => (v == null ? "—" : money(v, "IDR", "en"));
const fmt = (iso) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");

const S = { from: daysAgo(90), to: today(), time: read("review:time", []), payments: read("review:payments", {}), plan: { ...PLAN, ...read("review:plan", {}) }, deliv: read("review:deliveries", {}), manual: read("review:manual", []) };
const data = () => ({ accounts: read("pipeline:accounts", []), invoices: read("proposals:invoices", []), proposals: read("proposals:saved", {}) });
const save = () => { write("review:time", S.time); write("review:payments", S.payments); write("review:plan", S.plan); write("review:deliveries", S.deliv); write("review:manual", S.manual); };

/* ---------- form ---------- */
function field(label, input, hint) { const l = el("label", "field"); l.appendChild(el("span", "", label)); l.appendChild(input); if (hint) l.appendChild(el("p", "pk__hint", hint)); return l; }
function inp(type, value, on, o = {}) { const i = el("input"); i.type = type; i.value = value ?? ""; if (o.step) i.step = o.step; if (o.min != null) i.min = o.min; if (o.ph) i.placeholder = o.ph; i.addEventListener("input", () => on(i.value)); return i; }
function buildForm() {
  const f = $("form"); f.textContent = ""; const { proposals } = data();
  const d0 = el("details"); d0.open = true; d0.appendChild(el("summary", "", "Period")); const b0 = el("div", "pk__body"); const r0 = el("div", "pk__row");
  r0.appendChild(field("From", inp("date", S.from, (v) => { S.from = v; render(); }))); r0.appendChild(field("To", inp("date", S.to, (v) => { S.to = v; render(); }))); b0.appendChild(r0);
  b0.appendChild(el("p", "pk__hint", "The plan's first 90 days by default. The funnel counts every account in the Pipeline.")); d0.appendChild(b0); f.appendChild(d0);
  const d1 = el("details"); d1.open = true; d1.appendChild(el("summary", "", "Log time")); const b1 = el("div", "pk__body");
  const t = { date: today(), ref: "", days: "", note: "", who: "Founder" }; const sel = el("select"); sel.appendChild(Object.assign(el("option", "", "Choose the engagement (proposal)"), { value: "" }));
  for (const p of Object.values(proposals).sort((a, b) => (b.updated || 0) - (a.updated || 0))) sel.appendChild(Object.assign(el("option", "", `${p.ref} · ${p.client?.company || "no client"} · ${OFFER_NAMES[p.offer] || p.offer}`), { value: p.ref }));
  sel.addEventListener("change", () => { t.ref = sel.value; }); b1.appendChild(field("Engagement", sel, "Days are counted against the proposal's reference, the same reference its invoices carry."));
  const r1 = el("div", "pk__row"); r1.appendChild(field("Date", inp("date", t.date, (v) => { t.date = v; }))); r1.appendChild(field("Days (0.5 = half a day)", inp("number", "", (v) => { t.days = v; }, { step: "0.25", min: 0 }))); b1.appendChild(r1);
  const who = inp("text", "Founder", (v) => { t.who = v; }, { ph: "Founder" }); who.setAttribute("list", "rv-people"); const dl = el("datalist"); dl.id = "rv-people"; for (const n of [...new Set(["Founder", ...S.time.map((x) => x.who).filter(Boolean)])]) dl.appendChild(Object.assign(el("option"), { value: n })); b1.appendChild(dl);
  b1.appendChild(field("Who", who, "Founder, or the bench member's name: the Review tab shows how much of the work the founder carries."));
  b1.appendChild(field("What (optional)", inp("text", "", (v) => { t.note = v; }, { ph: "Storyboard, design, review, session…" })));
  const add = el("button", "btn btn--primary", "Add"); add.type = "button"; add.addEventListener("click", () => { const days = Number(t.days); if (!t.ref || !(days > 0)) { toast("Choose the engagement and enter the days.", "error"); return; }
    const p = proposals[t.ref]; S.time.push({ id: Math.random().toString(36).slice(2, 9), date: t.date, ref: t.ref, client: p?.client?.company || "", offer: p?.offer || "", days, note: t.note.trim(), who: (t.who || "Founder").trim() || "Founder" }); save(); buildForm(); render(); toast("Time logged."); });
  b1.appendChild(add); d1.appendChild(b1); f.appendChild(d1);
  const d2 = el("details"); d2.appendChild(el("summary", "", "Targets")); const b2 = el("div", "pk__body");
  for (const [k, label] of [["approaches", "Approaches"], ["conversations", "Conversations"], ["audits", "Deck Audits"], ["builds", "Builds"], ["retainers", "Retainers"], ["invoiced", "Revenue invoiced (Rp)"], ["dayRate", "Effective day rate (Rp)"], ["followOn", "Audit to follow-on (%)"]])
    b2.appendChild(field(label, inp("number", S.plan[k], (v) => { S.plan[k] = Number(v) || 0; save(); render(); })));
  b2.appendChild(el("p", "pk__hint", "Defaults are the 90-day targets in the assessment.")); d2.appendChild(b2); f.appendChild(d2);
}

/* ---------- board ---------- */
function card(title, sub) { const c = el("section", "rv__card"); c.appendChild(el("h2", "", title)); if (sub) c.appendChild(el("p", "", sub)); return c; }
function table(head, rows, numeric = []) { const t = el("table"), h = el("tr"); head.forEach((x, i) => h.appendChild(el("th", numeric.includes(i) ? "n" : "", x))); t.appendChild(h);
  for (const r of rows) { const tr = el("tr"); r.forEach((x, i) => { const td = el("td", numeric.includes(i) ? "n" : ""); if (x instanceof Node) td.appendChild(x); else td.textContent = x ?? ""; tr.appendChild(td); }); t.appendChild(tr); } return t; }
const read2 = (c, text) => c.appendChild(el("p", "rv__read", text));
function render() {
  const { accounts, invoices, proposals } = data(), on = today(), reg = register(invoices, S.payments, on), b = $("board"); b.textContent = "";
  $("doc-meta").textContent = `${accounts.length} accounts · ${invoices.length} invoices · ${S.time.reduce((a, t) => a + t.days, 0)} days logged`;
  // scorecard
  const sc = scorecard(accounts, reg, S.from, S.to, S.plan), c0 = card("Against the 90-day plan", `${fmt(S.from)} to ${fmt(S.to)}`), k = el("div", "rv__kpis");
  for (const x of sc) { const met = x.actual >= x.target, box = el("div", `rv__kpi${met ? " is-met" : ""}`); box.appendChild(el("span", "", x.label)); box.appendChild(el("b", "", x.money ? rp(x.actual) : String(x.actual)));
    const bar = el("i"), fill = el("i"); fill.style.width = `${Math.min(100, x.target ? Math.round((x.actual / x.target) * 100) : 0)}%`; bar.appendChild(fill); box.appendChild(bar); box.appendChild(el("span", "", `target ${x.money ? rp(x.target) : x.target}`)); k.appendChild(box); }
  c0.appendChild(k); b.appendChild(c0);
  const grid = el("div", "rv__grid"); b.appendChild(grid);
  // funnel
  const fn = funnel(accounts), c1 = card("Funnel", "Accounts in the Pipeline that ever reached each stage, and the conversion from the stage before.");
  c1.appendChild(table(["Stage", "Accounts", "From the stage before"], fn.map((x) => [x.stage === "won" ? "Won" : x.stage[0].toUpperCase() + x.stage.slice(1), String(x.n), x.rate == null ? "—" : `${x.rate}%`]), [1, 2]));
  const conv = fn.find((x) => x.stage === "conversation"), prop = fn.find((x) => x.stage === "proposal"), won = fn.find((x) => x.stage === "won");
  read2(c1, !fn[0].n ? "No approaches recorded yet. Use the cadence button in the Pipeline when an approach goes out." : conv.rate != null && conv.rate < 20 ? "Fewer than one in five approaches becomes a conversation: sharpen the prospect notes, use warm introductions, or change the target list." : won.rate != null && prop.n >= 3 && won.rate < 30 ? "Proposals are not converting: look at scope, timing and price in the proposals that were lost." : "Conversion is in line with the plan so far. Keep the weekly rhythm.");
  grid.appendChild(c1);
  // outreach
  const wk = weeklyTouches(accounts, on, 8), c2 = card("Outreach per week", "Approaches and follow-ups recorded with the Pipeline's cadence button. The plan: ten approaches a week."), max = Math.max(1, ...wk.map((w) => w.approaches + w.followUps));
  c2.appendChild(table(["Week of", "Approaches", "Follow-ups", ""], wk.map((w) => { const bar = el("span", "rv__bar"); bar.style.width = `${Math.round(((w.approaches + w.followUps) / max) * 120)}px`; return [new Date(`${w.week}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), String(w.approaches), String(w.followUps), bar]; }), [1, 2]));
  grid.appendChild(c2);
  // revenue
  const rv = revenue(reg, S.from, S.to), cc = concentration(reg), c3 = card("Revenue", "Invoiced before VAT in the period; outstanding and overdue include VAT, as invoiced.");
  const k3 = el("div", "rv__kpis"); for (const [l, v] of [["Invoiced", rv.invoiced], ["Collected", rv.collected], ["Outstanding", rv.outstanding], ["Overdue", rv.overdue]]) { const x = el("div", "rv__kpi"); x.appendChild(el("span", "", l)); x.appendChild(el("b", "", rp(v))); k3.appendChild(x); } c3.appendChild(k3);
  if (rv.months.length) c3.appendChild(table(["Month", "Invoiced", "Collected"], rv.months.map((m) => [m.month, rp(m.invoiced), rp(m.collected)]), [1, 2]));
  read2(c3, cc.share == null ? "No invoices yet." : `${cc.clients} client${cc.clients === 1 ? "" : "s"}; the largest (${cc.client}) is ${cc.share}% of revenue.${cc.share > 40 && cc.clients > 1 ? " Above 40%: one client's decision moves the year." : ""}${rv.overdue ? ` ${rp(rv.overdue)} is overdue: follow up this week.` : ""}`);
  grid.appendChild(c3);
  // day rates
  const dr = dayRates(invoices, S.time, proposals), c4 = card("Effective day rate", `Revenue invoiced on an engagement divided by the days logged on it. Target ${rp(S.plan.dayRate)} a day.`);
  if (dr.offers.length) c4.appendChild(table(["Offer", "Engagements", "Days", "Revenue", "Per day"], dr.offers.map((o) => [o.name, String(o.engagements), String(o.days), rp(o.revenue), o.rate == null ? "no days logged" : rp(o.rate)]), [1, 2, 3, 4]));
  else c4.appendChild(el("p", "rv__empty", "Log days against engagements to see this."));
  const low = dr.offers.filter((o) => o.rate != null && o.rate < S.plan.dayRate); read2(c4, low.length ? `Below target: ${low.map((o) => o.name).join(", ")}. Either the work takes longer than scoped (tighten the scope, use the bench) or the price is too low for the effort.` : dr.offers.some((o) => o.rate != null) ? "Every offer with days logged meets the day-rate target." : "Day rates appear once days are logged.");
  grid.appendChild(c4);
  // follow-on
  const fo = followOn(invoices), c5 = card("Audit to follow-on", `Clients first invoiced for a Deck Audit and later invoiced for other work. Target ${S.plan.followOn}%.`);
  c5.appendChild(table(["Audit clients", "Followed on", "Rate"], [[String(fo.audits), String(fo.converted), fo.rate == null ? "—" : `${fo.rate}%`]], [0, 1, 2]));
  read2(c5, fo.audits < 3 ? "Too few audits yet to judge." : fo.rate < S.plan.followOn ? "The audit is not leading to further work: propose the next deck within two working days of every audit, tied to the client's date." : "Audits are leading to further work as planned: the entry offer is doing its job.");
  grid.appendChild(c5);
  // the year: recurring revenue and renewals, workload, the scenarios
  const yr = yearTrack(reg, on), c10 = card("The year against the scenarios", "Revenue before VAT in the last twelve months, and the run rate (the last three months times four), against the assessment's twelve-month scenarios.");
  const k10 = el("div", "rv__kpis"); for (const [l, v] of [["Last twelve months", rp(yr.last12)], ["Run rate", rp(yr.runRate)], ...yr.scenarios.map((x) => [`${x.name} scenario`, rp(x.revenue)])]) { const x = el("div", "rv__kpi"); x.appendChild(el("span", "", l)); x.appendChild(el("b", "", v)); k10.appendChild(x); } c10.appendChild(k10);
  read2(c10, !yr.last12 ? "No revenue yet." : `The last twelve months are ${yr.bandLast12.text}; the run rate is ${yr.bandRunRate.text}.${["b-o", "above"].includes(yr.bandRunRate.key) ? " Above base: the founder's time is the limit, so the first hire belongs on the agenda." : ["below", "c-b"].includes(yr.bandRunRate.key) ? " Below base: revisit segments and the offer before adding cost." : ""}`);
  b.appendChild(c10);
  const g2 = el("div", "rv__grid"); b.appendChild(g2);
  const rc = recurring(reg, S.from, S.to), rts = retainers(proposals, on), c11 = card("Recurring revenue", "Revenue from retainers in the period, and every won retainer's term. The plan for months 7–12: half of revenue recurring, three to five retainers.");
  const k11 = el("div", "rv__kpis"); for (const [l, v] of [["Recurring share", rc.share == null ? "—" : `${rc.share}%`], ["Active retainers", String(rts.filter((r) => r.active).length)], ["Renewals due", String(rts.filter((r) => r.renewalDue).length)]]) { const x = el("div", "rv__kpi"); x.appendChild(el("span", "", l)); x.appendChild(el("b", "", v)); k11.appendChild(x); } c11.appendChild(k11);
  if (rts.length) c11.appendChild(table(["Client", "Term", "Ends in", ""], rts.map((r) => { const act = r.renewed ? el("span", "rv__tag rv__tag--paid", "renewal drafted") : r.renewalDue ? Object.assign(el("a", "btn", "Prepare renewal"), { href: `/proposals.html?renew=${encodeURIComponent(r.ref)}` }) : el("span", "rv__empty", r.active ? "" : "ended"); return [r.client, `${fmt(r.start)} to ${fmt(r.end)}`, r.daysLeft >= 0 ? `${r.daysLeft} days` : `ended ${-r.daysLeft} days ago`, act]; }), [2]));
  else c11.appendChild(el("p", "rv__empty", "Retainers appear here when a retainer proposal is marked Won."));
  read2(c11, rc.share == null ? "No revenue in the period yet." : rc.share >= 50 ? "Half or more of revenue is recurring: the base is predictable enough to plan capacity on." : "Less than half of revenue is recurring: convert season clients to annual retainers before adding one-off work.");
  g2.appendChild(c11);
  const wl = workload(S.time, S.from, S.to), c12 = card("Workload", `Days logged by person in the period, against ${wl.available} working days. Plan: the founder billable no more than 60% of working days, so selling and running the firm still happen.`);
  if (wl.people.length) c12.appendChild(table(["Who", "Days"], wl.people.map((x) => [x.who, String(x.days)]), [1]));
  const k12 = el("div", "rv__kpis"); for (const [l, v] of [["Founder billable", wl.founderShare == null ? "—" : `${wl.founderShare}%`], ["Done by the bench", wl.benchShare == null ? "—" : `${wl.benchShare}%`]]) { const x = el("div", "rv__kpi"); x.appendChild(el("span", "", l)); x.appendChild(el("b", "", v)); k12.appendChild(x); } c12.appendChild(k12);
  read2(c12, wl.founderShare == null || !wl.founderDays ? "Log days with who did them to see this." : wl.founderShare > 60 ? "The founder is billable more than 60% of working days: move production to the bench, or plan the first hire if the base case holds." : "Founder workload is within the plan.");
  g2.appendChild(c12);
  // win rate by offer
  const wr = winRates(proposals), c8 = card("Win rate by offer", "From each proposal's status in the Proposals tab (Sent, Won, Lost, Withdrawn). The evidence for the pricing review.");
  const REASON = { price: "price", timing: "timing", scope: "scope", competitor: "another firm", nodecision: "no decision", other: "other", unstated: "unstated" };
  if (wr.length) c8.appendChild(table(["Offer", "Sent", "Open", "Won", "Lost", "Win rate", "Average fee won", "Why lost"], wr.map((o) => [o.name, String(o.sent), String(o.open), String(o.won), String(o.lost), o.winRate == null ? "—" : `${o.winRate}%`, o.avgWonFee == null ? "—" : rp(o.avgWonFee), Object.entries(o.reasons).map(([k, v]) => `${REASON[k] || k} ${v}`).join(", ")]), [1, 2, 3, 4, 5, 6]));
  else c8.appendChild(el("p", "rv__empty", "Set each proposal's status (Proposals → Status) to see win rates."));
  const priceLosses = wr.reduce((a, o) => a + (o.reasons.price || 0), 0), high = wr.filter((o) => o.winRate != null && o.won + o.lost >= 4 && o.winRate > 50), lowWin = wr.filter((o) => o.winRate != null && o.won + o.lost >= 4 && o.winRate < 25);
  read2(c8, high.length ? `Winning more than half of ${high.map((o) => o.name).join(", ")} with at least four decided: the price is probably below what clients would pay. Raise it on the next proposals and watch the win rate.` : lowWin.length ? `Winning fewer than a quarter of ${lowWin.map((o) => o.name).join(", ")}: look at the reasons before changing the price.${priceLosses ? ` ${priceLosses} loss${priceLosses > 1 ? "es were" : " was"} on price.` : ""}` : "Too few decided proposals per offer to judge the price yet (four or more each).");
  b.appendChild(c8);
  // deliveries
  const dv = deliveries(proposals, S.deliv, S.manual, on), c9 = card("Deliveries", "What is owed on won work: a retainer's results calendar comes from its proposal; add other deliverables below. Record the date each one went out.");
  const k9 = el("div", "rv__kpis"); for (const [l, v] of [["Delivered", String(dv.delivered)], ["On time", dv.rate == null ? "—" : `${dv.rate}%`], ["Overdue", String(dv.overdue)]]) { const x = el("div", "rv__kpi"); x.appendChild(el("span", "", l)); x.appendChild(el("b", "", v)); k9.appendChild(x); } c9.appendChild(k9);
  if (dv.rows.length) c9.appendChild(table(["Due", "Client", "Deliverable", "Delivered on", "Status", ""], dv.rows.map((r) => { const rec = S.deliv[r.id] || (S.deliv[r.id] = {});
    const di = el("input"); di.type = "date"; di.value = r.delivered || ""; di.addEventListener("change", () => { rec.delivered = di.value; save(); render(); });
    const st = el("span", `rv__tag${r.status === "on time" ? " rv__tag--paid" : r.status === "late" || r.status === "overdue" ? " rv__tag--overdue" : ""}`, r.status);
    const del = r.manual ? Object.assign(el("button", "rv__del", "✕"), { type: "button", title: "Remove" }) : el("span"); if (r.manual) del.addEventListener("click", () => { S.manual = S.manual.filter((m) => m.id !== r.id); delete S.deliv[r.id]; save(); render(); });
    return [fmt(r.due), r.client, r.title, di, st, del]; })));
  else c9.appendChild(el("p", "rv__empty", "No deliverables yet: mark a proposal Won, or add one below."));
  const wonProps = Object.values(proposals).filter((p) => p.status?.state === "won"), add = el("div", "pk__row"); add.style.marginTop = "10px";
  const ws = el("select"); ws.appendChild(Object.assign(el("option", "", wonProps.length ? "Engagement (won proposal)" : "Mark a proposal Won first"), { value: "" })); for (const p of wonProps) ws.appendChild(Object.assign(el("option", "", `${p.ref} · ${p.client?.company || ""}`), { value: p.ref }));
  const wt = el("input"); wt.type = "text"; wt.placeholder = "Deliverable, e.g. Board deck final"; const wd = el("input"); wd.type = "date";
  const wb = el("button", "btn", "Add deliverable"); wb.type = "button"; wb.addEventListener("click", () => { if (!ws.value || !wt.value.trim() || !wd.value) { toast("Choose the engagement, name the deliverable and its due date.", "error"); return; } const p = proposals[ws.value]; S.manual.push({ id: `m-${Math.random().toString(36).slice(2, 9)}`, ref: ws.value, client: p?.client?.company || "", title: wt.value.trim(), due: wd.value }); save(); render(); toast("Deliverable added."); });
  for (const x of [ws, wt, wd, wb]) add.appendChild(x); c9.appendChild(add);
  read2(c9, dv.overdue ? `${dv.overdue} deliverable${dv.overdue > 1 ? "s are" : " is"} past due and not recorded as delivered.` : dv.rate != null && dv.rate < 100 ? "Not every deliverable went out on time: look at what was late and why (late figures, late sign-off, capacity) before the next cycle." : dv.delivered ? "Every deliverable recorded went out on time." : "Record each delivery to see the on-time rate.");
  b.appendChild(c9);
  // register
  const c6 = card("Invoices and payments", "Record the date each payment arrives, the amount received, and whether the PPh 23 withholding slip came with it.");
  if (reg.length) c6.appendChild(table(["Invoice", "Client", "Date", "Due", "Total", "Status", "Paid on", "Received", "Slip"], reg.map((r) => {
    const st = el("span", `rv__tag rv__tag--${r.status}`, r.status === "overdue" ? `overdue ${r.overdue} days` : r.status);
    const pay = (S.payments[r.number] = S.payments[r.number] || {}); const di = el("input"); di.type = "date"; di.value = pay.date || ""; di.addEventListener("change", () => { pay.date = di.value; save(); render(); });
    const am = el("input"); am.type = "text"; am.inputMode = "numeric"; am.placeholder = "net received"; am.value = pay.amount ? String(pay.amount) : ""; am.addEventListener("change", () => { pay.amount = Number(am.value.replace(/[^\d]/g, "")) || null; save(); });
    const sl = el("input"); sl.type = "checkbox"; sl.checked = Boolean(pay.slip); sl.addEventListener("change", () => { pay.slip = sl.checked; save(); });
    return [r.number, r.client, fmt(r.date), fmt(r.due), rp(r.total), st, di, am, sl]; }), [4]));
  else c6.appendChild(el("p", "rv__empty", "No invoices yet: they appear here when you save one in the Proposals tab."));
  b.appendChild(c6);
  // time log
  const c7 = card("Time logged");
  if (S.time.length) c7.appendChild(table(["Date", "Engagement", "Client", "Who", "Days", "What", ""], [...S.time].sort((a, b) => (a.date < b.date ? 1 : -1)).map((t) => { const del = el("button", "rv__del", "✕"); del.type = "button"; del.title = "Remove"; del.addEventListener("click", () => { S.time = S.time.filter((x) => x.id !== t.id); save(); render(); }); return [fmt(t.date), t.ref, t.client, t.who || "Founder", String(t.days), t.note, del]; }), [4]));
  else c7.appendChild(el("p", "rv__empty", "Nothing logged yet."));
  b.appendChild(c7);
  document.documentElement.dataset.rendered = String(Date.now());
}

function start() {
  $("btn-csv").addEventListener("click", () => { const reg = register(read("proposals:invoices", []), S.payments, today()), cell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [["Invoice", "Date", "Due", "Client", "Proposal", "Offer", "Before VAT", "VAT", "Total", "Status", "Paid on", "Received", "PPh 23 slip"], ...reg.map((r) => [r.number, r.date, r.due, r.client, r.ref, OFFER_NAMES[r.offer] || r.offer || "", r.revenue, r.vat ?? "", r.total, r.status, r.paidOn, r.received ?? "", r.slip ? "yes" : ""])];
    download(new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n"], { type: "text/csv" }), `Invoices ${today()}.csv`); });
  $("btn-backup").addEventListener("click", () => download(new Blob([JSON.stringify({ format: "metanoia-review", version: 1, saved: new Date().toISOString(), time: S.time, payments: S.payments, plan: S.plan, deliveries: S.deliv, manual: S.manual }, null, 2)], { type: "application/json" }), `Review backup ${today()}.json`));
  $("btn-restore").addEventListener("click", () => $("file").click());
  $("file").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const d = JSON.parse(await f.text()); if (d.format !== "metanoia-review") throw 0; if (!confirm("Replace the days, payments and targets here with the backup?")) return; Object.assign(S, { time: d.time || [], payments: d.payments || {}, plan: { ...PLAN, ...(d.plan || {}) }, deliv: d.deliveries || {}, manual: d.manual || [] }); save(); buildForm(); render(); toast("Backup restored."); } catch (err) { toast("That file is not a review backup.", "error"); } });
  buildForm(); render(); window.__review = { S, render }; document.documentElement.dataset.ready = "1";
}
start();
