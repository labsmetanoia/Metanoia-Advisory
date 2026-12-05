// Pipeline — the logic, with no page code, so the tests can run it in Node.
// An account is a listed company the firm wants to work with. Its reporting calendar gives the reason to call and the
// date to call by: the disclosure calendar's rules (copied from the website, src/assets/disclosure-calendar/calendar.js)
// turn the financial year-end into the dates of its results, annual report and AGM.
import { deadlines, RULES, iso, parse } from "./calendar.js";

export const STAGES = [
  { key: "target", label: "Target", open: true }, { key: "researched", label: "Researched", open: true },
  { key: "contacted", label: "Contacted", open: true }, { key: "conversation", label: "In conversation", open: true },
  { key: "proposal", label: "Proposal sent", open: true }, { key: "won", label: "Won", open: false },
  { key: "lost", label: "Lost", open: false }, { key: "later", label: "Not now", open: false },
];
export const stageOf = (k) => STAGES.find((s) => s.key === k) || STAGES[0];

// The moments a listed company is building a deck for investors, named for outreach.
export const MOMENTS = {
  "annual-fs": "Full-year results", "annual-report": "Annual report", "agm-latest": "AGM and public expose",
  "half-year-fs": "Half-year results", "q1-fs": "First-quarter results", "q3-fs": "Nine-month results",
};
// true while any rule behind these dates has not been checked against the regulation's text
export const INDICATIVE = RULES.some((r) => r.id in MOMENTS && r.status !== "checked");

const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const addDays = (s, n) => iso(new Date(parse(s).getTime() + n * 86400000));
export const today = () => iso(new Date());

// Every upcoming moment for a company whose financial year ends in fyeMonth (1–12), from `on` onwards, nearest first.
// approachBy: the date to get in touch, leadWeeks before the deadline (decks are written weeks before they are due).
export function windows(acc, on = today(), leadWeeks = 8) {
  const m = Math.min(12, Math.max(1, Number(acc.fyeMonth) || 12)), y = parse(on).getUTCFullYear(), out = [];
  for (const fy of [y - 2, y - 1, y]) {
    const yearEnd = iso(D(fy, m + 1, 0));
    for (const d of deadlines({ yearEnd, review: { H1: "limited", Q1: "none", Q3: "none" } })) if (d.date && d.id in MOMENTS && d.date >= on) out.push({ id: d.id, moment: MOMENTS[d.id], date: d.date, approachBy: addDays(d.date, -7 * leadWeeks), fyEnd: yearEnd });
  }
  const seen = new Set();
  return out.sort((a, b) => a.date.localeCompare(b.date)).filter((w) => !seen.has(w.id + w.date) && seen.add(w.id + w.date));
}
export const nextWindow = (acc, on, leadWeeks) => windows(acc, on, leadWeeks)[0] || null;
// The next moment worth approaching for: at least three weeks away, so there is still time to help with the deck.
export const nextOpening = (acc, on = today(), leadWeeks = 8) => windows(acc, addDays(on, 21), leadWeeks)[0] || null;

// What needs doing: overdue and upcoming next actions, and open accounts whose next window says "approach now".
export function agenda(accounts, on = today(), { days = 7, leadWeeks = 8 } = {}) {
  const until = addDays(on, days), open = accounts.filter((a) => stageOf(a.stage).open);
  const overdue = open.filter((a) => a.nextDate && a.nextDate < on).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  const due = open.filter((a) => a.nextDate && a.nextDate >= on && a.nextDate <= until).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  const approach = open.filter((a) => ["target", "researched"].includes(a.stage || "target")).map((a) => ({ a, w: nextOpening(a, on, leadWeeks) }))
    .filter((x) => x.w && x.w.approachBy <= addDays(on, 14)).sort((x, y) => x.w.date.localeCompare(y.w.date));
  const noNext = open.filter((a) => !a.nextDate && !["target"].includes(a.stage || "target"));
  return { overdue, due, approach, noNext };
}

// Stage counts, and this month's activity from each account's log (one line per touch).
export function funnel(accounts, on = today()) {
  const month = on.slice(0, 7), counts = Object.fromEntries(STAGES.map((s) => [s.key, 0]));
  for (const a of accounts) counts[stageOf(a.stage).key]++;
  // touches: what the user logged (stage changes are logged automatically and not counted); moves: stage changes made
  // this month, not the stage a company arrived with from an import
  const touches = accounts.flatMap((a) => (a.log || []).filter((l) => (l.date || "").startsWith(month) && !l.stage));
  const moved = (to) => accounts.filter((a) => (a.log || []).some((l) => (l.date || "").startsWith(month) && l.stage === to && !l.imported)).length;
  return { counts, month, touches: touches.length, contacted: moved("contacted"), conversations: moved("conversation"), proposals: moved("proposal"), won: moved("won") };
}

/* ---------- CSV ---------- */
// Reads comma- or semicolon-separated files (Excel in Indonesian settings saves with semicolons), quoted fields, a BOM.
export function parseCsv(text) {
  text = String(text || "").replace(/^\uFEFF/, ""); const first = text.split(/\r?\n/, 1)[0] || "";
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : first.includes("\t") && !first.includes(",") ? "\t" : ",";
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; } else cur += c; }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
const COLS = { company: ["company", "perusahaan", "name", "nama"], code: ["code", "ticker", "kode", "stock code", "kode saham"], sector: ["sector", "sektor", "industry"],
  fyeMonth: ["year_end_month", "year end month", "fye", "fye month", "financial year end", "akhir tahun buku"], contact: ["contact", "kontak", "contact name"], role: ["role", "title", "jabatan"],
  email: ["email", "e-mail"], phone: ["phone", "telepon", "mobile"], source: ["source", "sumber"], stage: ["stage", "tahap"], nextAction: ["next_action", "next action", "langkah berikut"],
  nextDate: ["next_date", "next date", "tanggal"], value: ["value", "nilai"], notes: ["notes", "catatan"] };
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], MONTHS_ID = ["jan", "feb", "mar", "apr", "mei", "jun", "jul", "agu", "sep", "okt", "nov", "des"];
export function monthOf(v) { const s = String(v || "").trim().toLowerCase(); if (!s) return 12; if (/^\d{1,2}$/.test(s) && +s >= 1 && +s <= 12) return +s;
  const k = s.slice(0, 3), i = MONTHS.indexOf(k) >= 0 ? MONTHS.indexOf(k) : MONTHS_ID.indexOf(k); if (i >= 0) return i + 1; const d = /^\d{4}-(\d{2})-\d{2}$/.exec(s) || /^\d{1,2}[/-](\d{1,2})$/.exec(s); return d ? Math.min(12, Math.max(1, +d[1])) : null; }
// a real calendar date as YYYY-MM-DD, "" for nothing, null for something that is not a date (31/31/2026, 30/02/2027)
const dateOf = (v) => { const s = String(v || "").trim(); if (!s) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s), n = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s), [y, mo, d] = m ? [+m[1], +m[2], +m[3]] : n ? [+n[3], +n[2], +n[1]] : [];
  if (!y) return null; const dt = D(y, mo, d); return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? iso(dt) : null; };

// Accounts from a CSV with a header row. Returns { accounts, skipped: [{ line, why }] }. Dates read as day/month/year.
export function accountsFromCsv(text, newId = () => Math.random().toString(36).slice(2, 10)) {
  const rows = parseCsv(text); if (!rows.length) return { accounts: [], skipped: [] };
  const head = rows[0].map((h) => h.trim().toLowerCase()), at = {};
  for (const [k, names] of Object.entries(COLS)) { const i = head.findIndex((h) => names.includes(h)); if (i >= 0) at[k] = i; }
  if (!("company" in at)) return { accounts: [], skipped: [{ line: 1, why: "No Company column in the first row" }] };
  const accounts = [], skipped = [], now = new Date().toISOString();
  rows.slice(1).forEach((r, n) => { const g = (k) => (k in at ? (r[at[k]] || "").trim() : ""), line = n + 2;
    if (!g("company")) { skipped.push({ line, why: "No company name" }); return; }
    const fye = monthOf(g("fyeMonth")), nd = dateOf(g("nextDate")), st = g("stage").toLowerCase(), stage = (STAGES.find((s) => s.key === st || s.label.toLowerCase() === st) || STAGES[0]).key;
    if (fye === null) { skipped.push({ line, why: `Year-end month not understood: ${g("fyeMonth")}` }); return; }
    if (nd === null) { skipped.push({ line, why: `Next date not understood (use YYYY-MM-DD or DD/MM/YYYY): ${g("nextDate")}` }); return; }
    accounts.push({ id: newId(), company: g("company"), code: g("code").toUpperCase(), sector: g("sector"), fyeMonth: fye, contact: g("contact"), role: g("role"), email: g("email"), phone: g("phone"),
      source: g("source"), stage, nextAction: g("nextAction"), nextDate: nd, value: g("value"), notes: g("notes"), log: [], created: now, updated: now }); });
  return { accounts, skipped };
}
const cell = (v) => { const s = String(v ?? ""); return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const CSV_HEAD = ["Company", "Code", "Sector", "Year end month", "Contact", "Role", "Email", "Phone", "Source", "Stage", "Next action", "Next date", "Value", "Notes"];
export function accountsCsv(accounts, on = today(), leadWeeks = 8) {
  const head = [...CSV_HEAD, "Next window", "Window date", "Approach by", "Last touch"];
  const rows = accounts.map((a) => { const w = nextWindow(a, on, leadWeeks), last = (a.log || []).map((l) => l.date).sort().pop() || "";
    return [a.company, a.code, a.sector, a.fyeMonth, a.contact, a.role, a.email, a.phone, a.source, stageOf(a.stage).label, a.nextAction, a.nextDate, a.value, a.notes, w ? w.moment : "", w ? w.date : "", w ? w.approachBy : "", last]; });
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
export const templateCsv = () => [CSV_HEAD.join(","), "PT Contoh Tbk,CNTH,Consumer,12,Name of the contact,Corporate Secretary,,,,Target,Find the IR contact,,,"].join("\r\n") + "\r\n";

/* ---------- calendar file of next actions ---------- */
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function fold(line) { const enc = new TextEncoder(), out = []; let cur = "", n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 75) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; } out.push(cur); return out.join("\r\n"); }
export function actionsIcs(accounts) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Metanoia Advisory//Pipeline//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const a of accounts) { if (!a.nextDate || !stageOf(a.stage).open) continue; const d = a.nextDate.replace(/-/g, ""), e = addDays(a.nextDate, 1).replace(/-/g, "");
    L.push("BEGIN:VEVENT", `UID:pipeline-${a.id}-${d}@metanoiaadvisors.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, fold(`SUMMARY:${esc(`${a.company}: ${a.nextAction || "next step"}`)}`), fold(`DESCRIPTION:${esc(`${stageOf(a.stage).label}${a.contact ? ` · ${a.contact}` : ""}${a.role ? `, ${a.role}` : ""}`)}`), "END:VEVENT"); }
  L.push("END:VCALENDAR"); return L.join("\r\n") + "\r\n";
}

/* ---------- outreach cadence: the approach, then two follow-ups (day 5 and day 12 after the approach) ---------- */
// Working days skip Saturdays and Sundays only (public holidays are not known here).
export function addWorkingDays(iso, n) { let d = parse(iso), left = n; while (left > 0) { d = new Date(d.getTime() + 86400000); const w = d.getUTCDay(); if (w !== 0 && w !== 6) left--; } return iso8601(d); }
const iso8601 = (d) => iso(d);
// Where the account is in the cadence: 0 = not approached, 1 = approached, 2 = followed up once, 3 = followed up twice.
export const cadenceStep = (a) => Math.max(0, ...(a.log || []).map((l) => Number(l.seq) || 0));
export const CADENCE_LABEL = ["Approach sent today", "Follow-up 1 sent today", "Follow-up 2 sent today"];
// The changes recording the next touch makes: { stage, nextAction, nextDate, log } (null once the cadence is complete).
export function recordTouch(a, on = today()) {
  const step = cadenceStep(a); if (step >= 3) return null;
  const first = (a.log || []).find((l) => Number(l.seq) === 1), stageNow = a.stage || "target";
  const stage = ["target", "researched"].includes(stageNow) ? "contacted" : stageNow;
  if (step === 0) return { stage, nextAction: "Follow up if there is no reply", nextDate: addWorkingDays(on, 5), log: { date: on, text: "Approach sent", seq: 1 } };
  if (step === 1) { const target = addWorkingDays(first ? first.date : on, 12), floor = addWorkingDays(on, 3); return { stage, nextAction: "Second follow-up if there is still no reply", nextDate: target > floor ? target : floor, log: { date: on, text: "Follow-up 1 sent", seq: 2 } }; }
  return { stage, nextAction: "No reply after two follow-ups: move to Not now, or try another contact", nextDate: addWorkingDays(on, 10), log: { date: on, text: "Follow-up 2 sent", seq: 3 } };
}
