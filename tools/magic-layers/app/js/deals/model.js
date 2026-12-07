// Deals — the logic, with no page code, so the tests can run it in Node.
// The transaction workflow from the December 2026 M&A assessment, built from what the firm already has rather than a
// platform: deal stages, a buyer or target register scored by fit (the assessment's "spreadsheet buyer register"), an
// indicative price range from sourced comparables, and the data request list. The register carries the governance rules:
// nobody is contacted without the client's approval, and nobody receives confidential information before a
// non-disclosure agreement and the identity, beneficial-owner and (for a buyer) ability-to-pay checks.
// Everything stays in the browser that uses it; nothing here is client data.

const B = (en, id) => ({ en, id });

export const KINDS = { sell: "Sell-side", buy: "Buy-side" };
// who is on the register: buyers for a sale, targets for an acquisition
export const PARTY = { sell: { one: "buyer", many: "Buyers" }, buy: { one: "target", many: "Targets" } };

export const DEAL_STAGES = [
  { key: "preparation", label: "Preparation", open: true }, { key: "approach", label: "Approach", open: true },
  { key: "information", label: "Information shared", open: true }, { key: "indications", label: "Indications", open: true },
  { key: "diligence", label: "Due diligence", open: true }, { key: "offers", label: "Binding offers", open: true },
  { key: "signing", label: "Signed, to complete", open: true }, { key: "completed", label: "Completed", open: false },
  { key: "hold", label: "On hold", open: false }, { key: "withdrawn", label: "Withdrawn", open: false },
];
export const dealStage = (k) => DEAL_STAGES.find((s) => s.key === k) || DEAL_STAGES[0];

// A party's progress, in order. "declined" and "excluded" end it at any point.
export const STATUSES = [
  { key: "longlist", label: "Longlist" }, { key: "shortlist", label: "Shortlist" }, { key: "approved", label: "Approved by the client" },
  { key: "contacted", label: "Contacted" }, { key: "nda", label: "NDA signed" }, { key: "info", label: "Information shared" },
  { key: "indication", label: "Indication" }, { key: "diligence", label: "Due diligence" }, { key: "offer", label: "Offer" },
  { key: "declined", label: "Declined", end: true }, { key: "excluded", label: "Excluded", end: true },
];
const rank = (k) => STATUSES.findIndex((s) => s.key === k);
export const statusOf = (k) => STATUSES.find((s) => s.key === k) || STATUSES[0];
export const PARTY_TYPES = { strategic: "Strategic", financial: "Financial (fund)", foreign: "Foreign strategic", family: "Family or private group" };

// The checks a party must pass before it receives confidential information. Ability to pay applies to buyers only.
export const CHECKS = [
  { key: "identity", label: "Identity", hint: "Deed of establishment, NIB or foreign registration, signatory's authority" },
  { key: "owners", label: "Beneficial owners", hint: "From the registry or the party's declaration, screened against sanctions and adverse news" },
  { key: "ability", label: "Ability to pay", hint: "Proof of funds or financing, or a fund's commitment letter", buyersOnly: true },
  { key: "references", label: "References", hint: "Past deals, advisers or banks; optional but recorded" , optional: true },
];
export const requiredChecks = (kind) => CHECKS.filter((c) => !c.optional && (!c.buyersOnly || kind === "sell"));

// What stops a party moving to a status. Returns plain sentences; empty means it may move.
export function blockers(deal, party, to) {
  const out = [], one = PARTY[deal.kind]?.one || "party", r = rank(to);
  if (r < 0 || statusOf(to).end) return out;
  if (r >= rank("contacted") && !party.approvedOn) out.push(`The client has not approved this ${one}: record the date of the client's written approval before any contact.`);
  if (r >= rank("info")) {
    if (!party.ndaOn) out.push(`No non-disclosure agreement is recorded for this ${one}: record the date it was signed before sharing information.`);
    const missing = requiredChecks(deal.kind).filter((c) => !party.checks?.[c.key]).map((c) => c.label.toLowerCase());
    if (missing.length) out.push(`Checks not done: ${missing.join(", ")}. Nothing confidential goes to a ${one} that has not passed them.`);
  }
  return out;
}

// Fit criteria, scored 1 to 5, and their default weights.
export const CRITERIA = {
  sell: [
    { key: "fit", label: "Strategic fit", w: 3 }, { key: "pay", label: "Ability to pay", w: 3 }, { key: "appetite", label: "Appetite and track record", w: 2 },
    { key: "certainty", label: "Certainty of completion (approvals, ownership limits)", w: 2 }, { key: "terms", label: "Likely terms for the seller (price, role, staff)", w: 2 },
  ],
  buy: [
    { key: "fit", label: "Strategic fit", w: 3 }, { key: "size", label: "Size and financial quality", w: 2 }, { key: "open", label: "Open to a foreign owner (ownership limits, licences)", w: 3 },
    { key: "willing", label: "Owners' likely willingness to sell", w: 2 }, { key: "integration", label: "Ease of integration (5 = easy)", w: 2 },
  ],
};
export const weightsOf = (deal) => Object.fromEntries((CRITERIA[deal.kind] || CRITERIA.sell).map((c) => [c.key, Number(deal.weights?.[c.key] ?? c.w) || 0]));
// The weighted average of the criteria scored so far (1.0–5.0), or null when none is scored.
export function fitScore(deal, party) {
  const w = weightsOf(deal); let num = 0, den = 0;
  for (const [k, wt] of Object.entries(w)) { const s = Number(party.scores?.[k]); if (s >= 1 && s <= 5 && wt > 0) { num += s * wt; den += wt; } }
  return den ? Math.round((num / den) * 10) / 10 : null;
}
// The register ordered for review: live parties by score, then the rest.
export function ranked(deal) {
  const live = (p) => !statusOf(p.status).end;
  return [...(deal.parties || [])].sort((a, b) => Number(live(b)) - Number(live(a)) || (fitScore(deal, b) ?? -1) - (fitScore(deal, a) ?? -1) || a.name.localeCompare(b.name));
}
export function registerSummary(deal) {
  const ps = deal.parties || [], by = Object.fromEntries(STATUSES.map((s) => [s.key, 0]));
  for (const p of ps) by[statusOf(p.status).key]++;
  // anyone already past a gate without what the gate asks for (from an import or an older record)
  const breaches = ps.filter((p) => !statusOf(p.status).end && blockers(deal, p, p.status).length).map((p) => p.name);
  return { total: ps.length, live: ps.filter((p) => !statusOf(p.status).end).length, by, breaches };
}

/* ---------- indicative price range ---------- */
export const RANGE_NOTE = B(
  "Indicative price range for the shareholders' own decision, from the comparables listed. It is not a valuation report and may not be relied on by others: formal valuations and fairness opinions come from a licensed public appraiser (KJPP).",
  "Kisaran harga indikatif untuk keputusan pemegang saham sendiri, berdasarkan pembanding yang tercantum. Ini bukan laporan penilaian dan tidak dapat diandalkan oleh pihak lain: penilaian formal dan pendapat kewajaran dikerjakan oleh penilai publik berizin (KJPP).");
export const METRICS = { ebitda: "EBITDA", revenue: "Revenue", earnings: "Net profit" };
const quartile = (xs, q) => { const s = [...xs].sort((a, b) => a - b), i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
// price: { metric, value (normalised, for the year chosen), netDebt, other (other adjustments to equity, + or -), comps: [{ name, kind, multiple, source, date }] }
// The multiple's lower quartile, median and upper quartile give the range. For net profit the multiple gives equity
// directly; for EBITDA and revenue it gives enterprise value, and equity is EV less net debt plus other adjustments.
export function priceRange(price = {}) {
  const value = Number(price.value) || 0, netDebt = Number(price.netDebt) || 0, other = Number(price.other) || 0, comps = price.comps || [];
  const used = comps.filter((c) => Number(c.multiple) > 0), xs = used.map((c) => Number(c.multiple)), warnings = [];
  if (!(value > 0)) warnings.push(`Enter the normalised ${(METRICS[price.metric] || "EBITDA").toLowerCase()}.`);
  if (used.length < 3) warnings.push(`${used.length} comparable${used.length === 1 ? "" : "s"} with a multiple: use at least three, and say why each is comparable.`);
  const unsourced = used.filter((c) => !String(c.source || "").trim()).map((c) => c.name || "unnamed");
  if (unsourced.length) warnings.push(`No source for ${unsourced.join(", ")}. Every multiple needs a source a reader can check.`);
  if (!xs.length || !(value > 0)) return { ok: false, n: used.length, warnings };
  const m = { low: quartile(xs, 0.25), mid: quartile(xs, 0.5), high: quartile(xs, 0.75) }, direct = price.metric === "earnings";
  const ev = direct ? null : { low: m.low * value, mid: m.mid * value, high: m.high * value };
  const eq = direct ? { low: m.low * value + other, mid: m.mid * value + other, high: m.high * value + other } : { low: ev.low - netDebt + other, mid: ev.mid - netDebt + other, high: ev.high - netDebt + other };
  const r = (o) => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));
  if (eq.low <= 0) warnings.push("The low end of the equity range is zero or negative: check net debt and the adjustments.");
  if (m.high > m.low * 2.5) warnings.push("The comparables' multiples are widely spread: narrow the set or explain the spread.");
  return { ok: true, n: used.length, multiples: { low: Math.round(m.low * 100) / 100, mid: Math.round(m.mid * 100) / 100, high: Math.round(m.high * 100) / 100 }, ev: r(ev), equity: r(eq), warnings };
}

/* ---------- data request list ---------- */
// The first request to the company, in both languages: what a readiness package or a buyer's due diligence needs.
export const DRL = [
  { key: "corp", title: B("Corporate", "Korporasi"), items: [
    ["corp-deeds", B("Deed of establishment and all amendments, with the Ministry of Law approvals", "Akta pendirian dan seluruh perubahannya, beserta persetujuan Kementerian Hukum")],
    ["corp-shareholders", B("Current shareholder register and the beneficial-owner declaration", "Daftar pemegang saham terkini dan pernyataan pemilik manfaat")],
    ["corp-group", B("Group structure chart: subsidiaries, affiliates and ownership percentages", "Bagan struktur grup: anak perusahaan, afiliasi dan persentase kepemilikan")],
    ["corp-board", B("Board of directors and commissioners, and minutes of shareholders' meetings for three years", "Susunan direksi dan dewan komisaris, serta risalah RUPS tiga tahun terakhir")],
  ] },
  { key: "fin", title: B("Financial", "Keuangan"), items: [
    ["fin-statements", B("Financial statements for three years, audited where available", "Laporan keuangan tiga tahun, yang diaudit bila ada")],
    ["fin-management", B("Monthly management accounts for the current and last financial year", "Laporan manajemen bulanan untuk tahun berjalan dan tahun buku terakhir")],
    ["fin-ledger", B("General ledger and trial balance for three years, as spreadsheets", "Buku besar dan neraca saldo tiga tahun, dalam bentuk spreadsheet")],
    ["fin-budget", B("Budget for the current year and any forecast or business plan", "Anggaran tahun berjalan dan proyeksi atau rencana bisnis yang ada")],
    ["fin-debt", B("Loans, leases and guarantees: agreements, balances and security given", "Pinjaman, sewa guna usaha dan jaminan: perjanjian, saldo dan agunan yang diberikan")],
    ["fin-related", B("Related-party transactions and balances, and any owner expenses paid by the company", "Transaksi dan saldo pihak berelasi, serta biaya pemilik yang dibayar perusahaan")],
    ["fin-wc", B("Receivables and payables ageing, and inventory by type", "Umur piutang dan utang usaha, serta persediaan per jenis")],
  ] },
  { key: "tax", title: B("Tax", "Pajak"), items: [
    ["tax-returns", B("Corporate income tax returns for five years", "SPT PPh Badan lima tahun terakhir")],
    ["tax-vat", B("VAT and withholding tax returns for the last two years", "SPT PPN dan PPh potong/pungut dua tahun terakhir")],
    ["tax-audits", B("Tax audits, assessments, objections and appeals, open or closed in five years", "Pemeriksaan, ketetapan, keberatan dan banding pajak, yang terbuka atau selesai dalam lima tahun")],
  ] },
  { key: "com", title: B("Commercial", "Komersial"), items: [
    ["com-customers", B("Revenue by customer, product and region for three years", "Pendapatan per pelanggan, produk dan wilayah tiga tahun terakhir")],
    ["com-contracts", B("Major customer and supplier contracts, and any exclusivity or change-of-control clauses", "Kontrak utama dengan pelanggan dan pemasok, serta klausul eksklusivitas atau perubahan pengendalian")],
    ["com-market", B("Market and competitor information the company holds", "Informasi pasar dan pesaing yang dimiliki perusahaan")],
  ] },
  { key: "people", title: B("People", "Sumber daya manusia"), items: [
    ["people-org", B("Organisation chart and headcount by function and location", "Struktur organisasi dan jumlah karyawan per fungsi dan lokasi")],
    ["people-terms", B("Company regulation or collective labour agreement, and key employees' terms", "Peraturan perusahaan atau perjanjian kerja bersama, serta ketentuan kerja karyawan kunci")],
    ["people-benefits", B("BPJS registrations and contributions, and the severance and pension liability", "Kepesertaan dan iuran BPJS, serta kewajiban pesangon dan pensiun")],
  ] },
  { key: "legal", title: B("Licences and legal", "Perizinan dan hukum"), items: [
    ["legal-licences", B("NIB, business licences and sector permits, with their expiry dates", "NIB, perizinan berusaha dan izin sektoral, beserta tanggal berakhirnya")],
    ["legal-disputes", B("Litigation, claims and regulatory proceedings, current or threatened", "Perkara, klaim dan proses regulasi, yang sedang berjalan atau berpotensi")],
    ["legal-ip", B("Trademarks and other intellectual property, and who owns them", "Merek dan kekayaan intelektual lainnya, serta pemiliknya")],
  ] },
  { key: "assets", title: B("Assets and systems", "Aset dan sistem"), items: [
    ["assets-land", B("Land titles and leases for every site", "Sertifikat tanah dan perjanjian sewa untuk setiap lokasi")],
    ["assets-fixed", B("Fixed-asset register and insurance policies", "Daftar aset tetap dan polis asuransi")],
    ["assets-it", B("Main IT systems and where personal data is stored and processed", "Sistem TI utama dan tempat data pribadi disimpan dan diproses")],
  ] },
];
export const DRL_KEYS = DRL.flatMap((s) => s.items.map(([k]) => k));
export const DRL_STATUS = { "": "Not yet requested", requested: "Requested", received: "Received", na: "Not applicable" };
export function drlProgress(deal) {
  const st = deal.drl || {}, n = { total: DRL_KEYS.length, requested: 0, received: 0, na: 0, open: 0 };
  for (const k of DRL_KEYS) { const s = st[k]?.status || ""; if (s === "requested") n.requested++; else if (s === "received") n.received++; else if (s === "na") n.na++; else n.open++; }
  n.done = n.received + n.na; n.pct = Math.round((n.done / n.total) * 100); return n;
}

/* ---------- agenda ---------- */
const addDays = (s, n) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const today = () => new Date().toISOString().slice(0, 10);
// Overdue and upcoming next actions across open deals and their parties, and any party past a gate without its checks.
export function agenda(deals, on = today(), days = 7) {
  const until = addDays(on, days), items = [];
  for (const d of deals) {
    if (!dealStage(d.stage).open) continue;
    if (d.nextDate) items.push({ deal: d, who: null, text: d.nextAction || "Next step", date: d.nextDate });
    for (const p of d.parties || []) if (!statusOf(p.status).end && p.nextDate) items.push({ deal: d, who: p, text: p.nextAction || "Next step", date: p.nextDate });
  }
  const sorted = items.sort((a, b) => a.date.localeCompare(b.date));
  return { overdue: sorted.filter((x) => x.date < on), due: sorted.filter((x) => x.date >= on && x.date <= until), breaches: deals.filter((d) => dealStage(d.stage).open).flatMap((d) => registerSummary(d).breaches.map((name) => ({ deal: d, name }))) };
}

/* ---------- new records, exports ---------- */
export const newDeal = (id, kind = "sell", on = today()) => ({ id, name: "", kind, client: "", proposalRef: "", stage: "preparation", opened: on, nextAction: "", nextDate: "", notes: "", weights: {}, parties: [], drl: {}, price: { metric: "ebitda", value: 0, netDebt: 0, other: 0, comps: [] }, log: [] });
export const newParty = (id) => ({ id, name: "", type: "strategic", country: "Indonesia", source: "", why: "", scores: {}, status: "longlist", approvedOn: "", ndaOn: "", checks: {}, checkedOn: "", nextAction: "", nextDate: "", notes: "" });

const csvCell = (v) => { const s = String(v ?? ""); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function partiesCsv(deal) {
  const crit = CRITERIA[deal.kind] || CRITERIA.sell, head = ["Name", "Type", "Country", "Why it fits", "Source", ...crit.map((c) => c.label), "Fit score", "Status", "Client approval", "NDA signed", ...CHECKS.map((c) => c.label), "Checked on", "Next action", "Next date", "Notes"];
  const rows = ranked(deal).map((p) => [p.name, PARTY_TYPES[p.type] || p.type, p.country, p.why, p.source, ...crit.map((c) => p.scores?.[c.key] ?? ""), fitScore(deal, p) ?? "", statusOf(p.status).label, p.approvedOn, p.ndaOn, ...CHECKS.map((c) => (p.checks?.[c.key] ? "yes" : "")), p.checkedOn, p.nextAction, p.nextDate, p.notes]);
  return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}
export function drlCsv(deal) {
  const st = deal.drl || {}, rows = [["Section", "Item (EN)", "Item (ID)", "Status", "Date"]];
  for (const s of DRL) for (const [k, t] of s.items) rows.push([s.title.en, t.en, t.id, DRL_STATUS[st[k]?.status || ""], st[k]?.date || ""]);
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}
const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// The data request list to send to the company: both languages side by side, numbered, with a column for its answers.
export function drlHtml(deal, firm = "Metanoia Advisory") {
  let n = 0; const st = deal.drl || {};
  const body = DRL.map((s) => `<h2>${esc(s.title.id)} / ${esc(s.title.en)}</h2><table><tr><th>No.</th><th>Permintaan</th><th>Request</th><th>Status</th></tr>${s.items.map(([k, t]) => `<tr><td>${++n}</td><td>${esc(t.id)}</td><td>${esc(t.en)}</td><td>${st[k]?.status === "na" ? "N/A" : st[k]?.status === "received" ? "✓" : ""}</td></tr>`).join("")}</table>`).join("");
  const title = deal.name || "Project";
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(title)}: daftar permintaan data / data request list</title><style>
@page{size:A4;margin:16mm}body{font:11px/1.5 Inter,Arial,sans-serif;color:#111;max-width:800px;margin:0 auto;padding:24px}h1{font:600 20px Georgia,serif;margin:0 0 4px}.k{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#7A5B00;font-weight:600}
h2{font:600 13px Georgia,serif;margin:16px 0 4px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #E3DED3;padding:4px 6px;text-align:left;vertical-align:top}th{font-size:9.5px;text-transform:uppercase;letter-spacing:.06em;color:#6B6862}td:first-child{width:28px;color:#6B6862}td:last-child{width:56px}
p{color:#44423E}footer{margin-top:20px;border-top:1px solid #E3DED3;padding-top:6px;color:#6B6862;font-size:9.5px}</style></head><body>
<div class="k">Daftar permintaan data · Data request list</div><h1>${esc(title)}</h1>
<p>Mohon unggah dokumen ke ruang data yang disepakati, bukan melalui email. Tandai “N/A” bila tidak berlaku. / Please upload documents to the agreed data room, not by email. Mark “N/A” where an item does not apply.</p>
${body}<footer>${esc(firm)} · Rahasia / Confidential</footer></body></html>`;
}

// Rules for AI and data in transaction work (the assessment, section 8.3), shown on the screen and in the README.
export const AI_RULES = [
  "Unpublished results and other inside information go into no AI service; they are checked by software on the firm's own computers.",
  "Other client files go into an AI service only with the client's written consent, through a business service under a data-processing agreement, never into consumer tools.",
  "A person reconciles every figure an AI tool produces to its source before it enters a document; no AI-generated number goes out unchecked.",
  "Every drafted section and translation passes the Deck Auditor and a second reader against the figure register.",
  "An analyst reviews every name on an AI-assisted longlist, and every party approached passes the integrity checks.",
  "Comparables and market facts carry their source; the price range is labelled indicative, never a valuation.",
];
