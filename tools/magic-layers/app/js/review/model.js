// Business review — the numbers that test the business model, from what the other tabs already keep in this browser:
// Pipeline accounts (stages, touches), saved proposals and issued invoices; plus two things entered here: days spent per
// engagement and payments received. No page code, so the tests can run it in Node.

export const STAGE_ORDER = ["target", "researched", "contacted", "conversation", "proposal", "won"];
export const OFFER_NAMES = { deckAudit: "Deck Audit", deckAuditQuarterly: "Quarterly Deck Audit", deckProject: "Deck build", retainer: "Results retainer", templateSystem: "Template system", report: "Report", custom: "Other" };
const AUDITS = new Set(["deckAudit", "deckAuditQuarterly"]);
const between = (d, from, to) => (!from || d >= from) && (!to || d <= to);

// Did an account ever reach a stage (its current stage, or a logged stage change, counts)? Lost and Not now are exits.
export function reached(a, stage) {
  const k = STAGE_ORDER.indexOf(stage), cur = STAGE_ORDER.indexOf(a.stage || "target");
  if (cur >= k) return true;
  return (a.log || []).some((l) => l.stage && !l.imported && STAGE_ORDER.indexOf(l.stage) >= k) || (k <= 2 && (a.log || []).some((l) => Number(l.seq) >= 1));
}
// The funnel: how many accounts reached each stage, and the conversion from one stage to the next.
export function funnel(accounts) {
  const steps = ["contacted", "conversation", "proposal", "won"].map((s) => ({ stage: s, n: accounts.filter((a) => reached(a, s)).length }));
  return steps.map((x, i) => ({ ...x, rate: i ? (steps[i - 1].n ? Math.round((x.n / steps[i - 1].n) * 100) : null) : null }));
}
// Outreach per ISO week (Monday start): approaches and follow-ups recorded with the Pipeline's cadence button.
export function weeklyTouches(accounts, on, weeks = 8) {
  const monday = (iso) => { const d = new Date(`${iso}T00:00:00Z`), w = (d.getUTCDay() + 6) % 7; return new Date(d.getTime() - w * 86400000).toISOString().slice(0, 10); };
  const start = monday(on), out = [];
  for (let i = weeks - 1; i >= 0; i--) { const wk = new Date(new Date(`${start}T00:00:00Z`).getTime() - i * 7 * 86400000).toISOString().slice(0, 10); out.push({ week: wk, approaches: 0, followUps: 0 }); }
  for (const a of accounts) for (const l of a.log || []) { const s = Number(l.seq) || 0; if (!s || !l.date) continue; const row = out.find((w) => w.week === monday(l.date)); if (row) { if (s === 1) row.approaches++; else row.followUps++; } }
  return out;
}

const net = (inv) => (typeof inv.subtotal === "number" ? inv.subtotal : inv.total);   // revenue before VAT
// Invoices with their payment state on a date: paid, due, or overdue by n days.
export function register(invoices, payments, on) {
  return [...invoices].sort((a, b) => (a.date < b.date ? -1 : 1)).map((inv) => { const p = payments[inv.number] || null, paid = Boolean(p && p.date);
    const overdue = !paid && inv.due && inv.due < on ? Math.round((new Date(`${on}T00:00:00Z`) - new Date(`${inv.due}T00:00:00Z`)) / 86400000) : 0;
    return { ...inv, revenue: net(inv), paid, paidOn: p?.date || "", received: p?.amount ?? null, slip: Boolean(p?.slip), status: paid ? "paid" : overdue ? "overdue" : "due", overdue }; });
}
// Invoiced revenue (before VAT) by month, and what has been collected.
export function revenue(reg, from, to) {
  const rows = reg.filter((r) => between(r.date, from, to)), months = {};
  for (const r of rows) { const m = r.date.slice(0, 7); months[m] = months[m] || { month: m, invoiced: 0, collected: 0 }; months[m].invoiced += r.revenue; if (r.paid) months[m].collected += r.revenue; }
  const invoiced = rows.reduce((a, r) => a + r.revenue, 0), outstanding = reg.filter((r) => !r.paid).reduce((a, r) => a + r.total, 0), overdue = reg.filter((r) => r.status === "overdue").reduce((a, r) => a + r.total, 0);
  return { invoiced, collected: rows.filter((r) => r.paid).reduce((a, r) => a + r.revenue, 0), outstanding, overdue, months: Object.values(months).sort((a, b) => (a.month < b.month ? -1 : 1)) };
}
// Effective day rate by offer: revenue invoiced on an engagement's proposal reference, divided by the days logged on it.
export function dayRates(invoices, time, proposals = {}) {
  const offerOf = (ref) => invoices.find((i) => i.ref === ref && i.offer)?.offer || proposals[ref]?.offer || "custom";
  const byRef = {}; for (const i of invoices) { byRef[i.ref] = byRef[i.ref] || { ref: i.ref, client: i.client, revenue: 0, days: 0 }; byRef[i.ref].revenue += net(i); }
  for (const t of time) { const r = byRef[t.ref] || (byRef[t.ref] = { ref: t.ref, client: t.client || proposals[t.ref]?.client?.company || "", revenue: 0, days: 0 }); r.days += Number(t.days) || 0; }
  const engagements = Object.values(byRef).map((e) => ({ ...e, offer: offerOf(e.ref), rate: e.days ? Math.round(e.revenue / e.days) : null }));
  const offers = {}; for (const e of engagements) { const o = offers[e.offer] || (offers[e.offer] = { offer: e.offer, name: OFFER_NAMES[e.offer] || e.offer, revenue: 0, days: 0, engagements: 0 }); o.revenue += e.revenue; o.days += e.days; o.engagements++; }
  return { engagements, offers: Object.values(offers).map((o) => ({ ...o, rate: o.days ? Math.round(o.revenue / o.days) : null })) };
}
// Audit to follow-on: of the clients first invoiced for a Deck Audit, how many were later invoiced for something else.
export function followOn(invoices) {
  const byClient = {}; for (const i of [...invoices].sort((a, b) => (a.date < b.date ? -1 : 1))) (byClient[i.client] = byClient[i.client] || []).push(i);
  const started = Object.entries(byClient).filter(([, l]) => AUDITS.has(l[0].offer)), converted = started.filter(([, l]) => l.some((i) => i.offer && !AUDITS.has(i.offer)));
  return { audits: started.length, converted: converted.length, rate: started.length ? Math.round((converted.length / started.length) * 100) : null, clients: converted.map(([c]) => c) };
}
// Revenue concentration: the largest client's share of revenue invoiced.
export function concentration(reg) {
  const by = {}; for (const r of reg) by[r.client] = (by[r.client] || 0) + r.revenue; const total = Object.values(by).reduce((a, b) => a + b, 0);
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return top ? { client: top[0], share: Math.round((top[1] / total) * 100), clients: Object.keys(by).length } : { client: "", share: null, clients: 0 };
}
// The 90-day plan's targets, from the assessment (editable on the page).
export const PLAN = { approaches: 40, conversations: 12, audits: 6, builds: 2, retainers: 1, invoiced: 150000000, dayRate: 8000000, followOn: 33 };
// Against the plan: counts from the Pipeline and the invoices, in the period.
export function scorecard(accounts, reg, from, to, plan = PLAN) {
  const inPeriod = (l) => between(l.date || "", from, to);
  const approaches = accounts.filter((a) => (a.log || []).some((l) => Number(l.seq) === 1 && inPeriod(l))).length;
  const conversations = accounts.filter((a) => (a.log || []).some((l) => l.stage === "conversation" && !l.imported && inPeriod(l))).length;
  const refsBy = (pred) => new Set(reg.filter((r) => between(r.date, from, to) && pred(r.offer)).map((r) => r.ref)).size;
  return [
    { key: "approaches", label: "Approaches sent", actual: approaches, target: plan.approaches },
    { key: "conversations", label: "Conversations", actual: conversations, target: plan.conversations },
    { key: "audits", label: "Deck Audits invoiced", actual: refsBy((o) => AUDITS.has(o)), target: plan.audits },
    { key: "builds", label: "Builds and other projects invoiced", actual: refsBy((o) => o && !AUDITS.has(o) && o !== "retainer"), target: plan.builds },
    { key: "retainers", label: "Retainers invoiced", actual: refsBy((o) => o === "retainer"), target: plan.retainers },
    { key: "invoiced", label: "Revenue invoiced (before VAT)", actual: reg.filter((r) => between(r.date, from, to)).reduce((a, r) => a + r.revenue, 0), target: plan.invoiced, money: true },
  ];
}

/* ---------- pricing review: win rate by offer, from the proposals' status ---------- */
OFFER_NAMES.businessCase = "Business case";
export function winRates(proposals) {
  const by = {};
  for (const p of Object.values(proposals)) { const st = p.status?.state || "draft"; if (st === "draft") continue;
    const o = by[p.offer] || (by[p.offer] = { offer: p.offer, name: OFFER_NAMES[p.offer] || p.offer, sent: 0, open: 0, won: 0, lost: 0, withdrawn: 0, wonFees: 0, reasons: {} });
    o.sent++; if (st === "sent") o.open++; if (st === "won") { o.won++; o.wonFees += Number(p.fee) || 0; } if (st === "lost") { o.lost++; const r = p.status.reason || "unstated"; o.reasons[r] = (o.reasons[r] || 0) + 1; } if (st === "withdrawn") o.withdrawn++; }
  return Object.values(by).map((o) => ({ ...o, winRate: o.won + o.lost ? Math.round((o.won / (o.won + o.lost)) * 100) : null, avgWonFee: o.won ? Math.round(o.wonFees / o.won) : null }));
}

/* ---------- deliveries: what is owed on won work, and whether it went out on time ---------- */
// From won proposals: every step with a due date (a retainer's results calendar), plus deliveries added by hand.
// records: { [id]: { delivered, due } } for steps; manual: [{ id, ref, client, title, due, delivered }].
export function deliveries(proposals, records = {}, manual = [], on) {
  const rows = [];
  for (const p of Object.values(proposals)) { if (p.status?.state !== "won") continue;
    (p.steps || []).forEach((s, i) => { if (!s.due) return; const id = `${p.ref}#${i}`, r = records[id] || {};
      rows.push({ id, ref: p.ref, client: p.client?.company || "", title: s.title?.en || s.title?.id || "", due: r.due || s.due, delivered: r.delivered || "", manual: false }); }); }
  for (const m of manual) rows.push({ ...m, delivered: records[m.id]?.delivered || m.delivered || "", manual: true });
  for (const r of rows) r.status = r.delivered ? (r.delivered <= r.due ? "on time" : "late") : r.due < on ? "overdue" : "open";
  const done = rows.filter((r) => r.delivered), onTime = done.filter((r) => r.status === "on time").length;
  return { rows: rows.sort((a, b) => (a.due < b.due ? -1 : 1)), delivered: done.length, onTime, rate: done.length ? Math.round((onTime / done.length) * 100) : null, overdue: rows.filter((r) => r.status === "overdue").length };
}

/* ---------- months 7–12: recurring revenue, retainer renewals, workload, the year against the scenarios ---------- */
OFFER_NAMES.entryPack = "Entry decision pack";
Object.assign(OFFER_NAMES, { sellReady: "Sell-side readiness", dealDocs: "Deal documents (white-label)", successionPack: "Succession board pack", acqEntry: "Acquisition-led entry" });
Object.assign(OFFER_NAMES, { sellMandate: "Sell-side mandate", buyMandate: "Buy-side mandate" });
// months later or earlier, keeping the day but never running past the end of the target month (31 May − 3 months = 28 Feb)
const addMonths = (iso, n) => { const [y, m, d] = iso.split("-").map(Number), last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 86400000);

// The share of revenue (before VAT) in the period that comes from retainers.
export function recurring(reg, from, to) {
  const rows = reg.filter((r) => between(r.date, from, to)), total = rows.reduce((a, r) => a + r.revenue, 0), ret = rows.filter((r) => r.offer === "retainer").reduce((a, r) => a + r.revenue, 0);
  return { total, retainer: ret, share: total ? Math.round((ret / total) * 100) : null };
}
// Won retainers with their term, and whether renewal is due (within 60 days of the end, or up to 30 days past it).
export function retainers(proposals, on) {
  return Object.values(proposals).filter((p) => p.offer === "retainer" && p.status?.state === "won").map((p) => { const end = addMonths(p.date, Number(p.months) || 12), left = daysBetween(on, end), renewed = Object.values(proposals).some((q) => q.renewalOf === p.ref);
    return { ref: p.ref, client: p.client?.company || "", start: p.date, end, daysLeft: left, active: left >= 0, renewed, renewalDue: !renewed && left <= 60 && left >= -30 }; }).sort((a, b) => (a.end < b.end ? -1 : 1));
}
// Working days (Monday to Friday) in a period.
export function workingDaysIn(from, to) { let n = 0; for (let d = from; d <= to; d = new Date(new Date(`${d}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10)) { const w = new Date(`${d}T00:00:00Z`).getUTCDay(); if (w && w !== 6) n++; } return n; }
// Days logged by person, and the founder's billable share of the working days in the period.
export function workload(time, from, to, founder = "Founder") {
  const by = {}; for (const t of time) if (between(t.date, from, to)) { const w = (t.who || founder).trim() || founder; by[w] = (by[w] || 0) + (Number(t.days) || 0); }
  const avail = workingDaysIn(from, to), fDays = by[founder] || 0, total = Object.values(by).reduce((a, b) => a + b, 0);
  return { people: Object.entries(by).map(([who, days]) => ({ who, days })).sort((a, b) => b.days - a.days), available: avail, founderDays: fDays, founderShare: avail ? Math.round((fDays / avail) * 100) : null, benchShare: total ? Math.round(((total - fDays) / total) * 100) : null };
}
// The assessment's twelve-month scenarios (revenue before VAT) and where the business is tracking.
export const SCENARIOS = [{ key: "conservative", name: "Conservative", revenue: 280000000 }, { key: "base", name: "Base", revenue: 1080000000 }, { key: "optimistic", name: "Optimistic", revenue: 2270000000 }];
export function yearTrack(reg, on) {
  const from12 = addMonths(on, -12), from3 = addMonths(on, -3), last12 = reg.filter((r) => r.date > from12 && r.date <= on).reduce((a, r) => a + r.revenue, 0), last3 = reg.filter((r) => r.date > from3 && r.date <= on).reduce((a, r) => a + r.revenue, 0), runRate = last3 * 4;
  // where a figure sits among the scenarios: below the first, between two, or above the last
  const band = (v) => { const [c, b, o] = SCENARIOS; return v < c.revenue ? { key: "below", text: "below the conservative scenario" } : v < b.revenue ? { key: "c-b", text: "between the conservative and base scenarios" } : v < o.revenue ? { key: "b-o", text: "between the base and optimistic scenarios" } : { key: "above", text: "at or above the optimistic scenario" }; };
  return { last12, runRate, bandLast12: band(last12), bandRunRate: band(runRate), scenarios: SCENARIOS };
}
