// Invoices from an accepted proposal: one invoice per instalment (fixed fee), per month (retainer or mandate retainer)
// or for a mandate's success fee once the completion value is entered, numbered
// INV/YYYY/MM/NNN, in the proposal's language or both. A commercial invoice only: when VAT is charged, the tax invoice
// (Faktur Pajak) is issued separately in the tax system. No page code, so the tests can run it in Node.
import { money, moneyWords } from "./words.js";
import { totals, successFee } from "./doc.js";

const B = (en, id) => ({ en, id });
const T = {
  title: B("Invoice", "Tagihan"), number: B("Invoice number", "Nomor tagihan"), date: B("Date", "Tanggal"), due: B("Due date", "Jatuh tempo"), ref: B("Proposal reference", "Nomor proposal"),
  from: B("From", "Dari"), to: B("Bill to", "Ditagihkan kepada"), attention: B("Attention", "Up."), taxId: B("NPWP", "NPWP"), desc: B("Description", "Uraian"), amount: B("Amount", "Jumlah"),
  subtotal: B("Subtotal", "Subtotal"), vat: B("VAT", "PPN"), total: B("Total due", "Total tagihan"), words: B("In words", "Terbilang"), pay: B("Payment", "Pembayaran"),
  payText: (s, en, id) => B(`Please pay by ${en} to ${s.bankName}, account ${s.bankAccount}, in the name of ${s.bankHolder}, quoting the invoice number.`, `Mohon dibayarkan paling lambat ${id} ke ${s.bankName}, rekening ${s.bankAccount}, atas nama ${s.bankHolder}, dengan mencantumkan nomor tagihan.`),
  pph: (e) => B(`If you withhold income tax (PPh 23) on this invoice, please send the withholding slip (bukti potong) to ${e}.`, `Apabila Anda memotong PPh 23 atas tagihan ini, mohon kirimkan bukti potong ke ${e}.`),
  faktur: B("This is a commercial invoice. The tax invoice (Faktur Pajak) for the VAT is issued separately.", "Ini adalah tagihan komersial. Faktur Pajak atas PPN diterbitkan terpisah."),
  month: (n, of) => B(`month ${n} of ${of}`, `bulan ke-${n} dari ${of}`), monthly: B("Monthly fee", "Biaya bulanan"), retainer: B("Monthly retainer", "Retainer bulanan"),
  success: (en, id, cen, cid) => B(`Success fee on completion, transaction value ${en}, less the retainer of ${cen} credited`, `Success fee atas penyelesaian transaksi, nilai transaksi ${id}, dikurangi retainer sebesar ${cid} yang diperhitungkan`),
};
const pickL = (b, lang) => (lang === "bi" ? `${b.id} / ${b.en}` : b[lang === "id" ? "id" : "en"]);
const txt = (b, lang) => (typeof b === "string" ? b : pickL(b, lang));
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (iso, n) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + Number(n || 0)); return ymd(d); };
export const fmtDate = (iso, lang) => { const f = (l) => new Date(`${iso}T00:00:00`).toLocaleDateString(l === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); return lang === "bi" ? `${f("id")} / ${f("en")}` : f(lang); };
export const invoiceNumber = (iso, n) => `INV/${iso.slice(0, 4)}/${iso.slice(5, 7)}/${String(n).padStart(3, "0")}`;

// What can be invoiced from this proposal: its instalments (fixed fee) or its months (retainer). Amounts before VAT.
// A mandate bills its retainer months and, once the value at completion is entered, the success fee less the retainer
// credited: the months already invoiced (opts.retainerMonths, counted from the saved invoices), or the full term.
export function billable(p, s, opts = {}) {
  const t = totals(p, s);
  if (t.basis === "mandate") {
    const months = Array.from({ length: t.months }, (_, i) => ({ key: `m${i + 1}`, label: { en: `${T.retainer.en}, ${T.month(i + 1, t.months).en}`, id: `${T.retainer.id}, ${T.month(i + 1, t.months).id}` }, amount: t.fee }));
    const value = Number(p.mandate?.completion) || 0, fee = successFee(p, value); if (!(value > 0 && fee > 0)) return months;
    const paid = Number.isFinite(opts.retainerMonths) ? Math.min(t.months, Math.max(0, opts.retainerMonths)) : t.months, credit = t.fee * paid, cur = p.currency || "IDR";
    const l = T.success(money(value, cur, "en"), money(value, cur, "id"), money(credit, cur, "en"), money(credit, cur, "id"));
    return [...months, { key: "s", label: l, amount: Math.max(0, fee - credit) }];
  }
  if (t.basis === "monthly") return Array.from({ length: t.months }, (_, i) => ({ key: `m${i + 1}`, label: { en: `${T.monthly.en}, ${T.month(i + 1, t.months).en}`, id: `${T.monthly.id}, ${T.month(i + 1, t.months).id}` }, amount: t.fee }));
  return (p.schedule || []).map((x, i) => ({ key: `i${i + 1}`, label: { en: `${x.label.en || x.label.id} (${x.pct}%)`, id: `${x.label.id || x.label.en} (${x.pct}%)` }, amount: Math.round(t.fee * (Number(x.pct) || 0) / 100) }));
}

// opts: { number, date (YYYY-MM-DD), keys: [billable keys], clientTaxId, lang: en | id | bi, retainerMonths (mandates) }
export function invoiceModel(p, s, opts) {
  const lang = opts.lang || (p.mode === "bi" ? "bi" : p.mode === "id" ? "id" : "en"), t = totals(p, s), all = billable(p, s, { retainerMonths: opts.retainerMonths });
  const items = all.filter((x) => (opts.keys || []).includes(x.key)), subtotal = items.reduce((a, x) => a + x.amount, 0);
  const rate = t.rate || 0, vat = Math.round(subtotal * rate / 100), total = subtotal + vat, cur = p.currency || "IDR", due = addDays(opts.date, s.days || 14);
  const subject = { en: p.subject?.en || "", id: p.subject?.id || "" };
  return { lang, number: opts.number, date: opts.date, due, ref: p.ref, cur, rate, items, subtotal, vat, total,
    firm: { name: s.legalName || "", trading: s.tradingName || "", address: s.address || "", taxId: s.taxId || "", email: s.email || "", phone: s.phone || "" },
    client: { name: p.client.company || "", address: p.client.address || "", contact: p.client.contact || "", email: p.client.email || "", taxId: (opts.clientTaxId || "").trim() },
    subject, signatory: s.signatory || "", signatoryTitle: s.signatoryTitle || "", bank: { bankName: s.bankName, bankAccount: s.bankAccount, bankHolder: s.bankHolder } };
}

export function invoiceProblems(m) {
  const out = [];
  if (!m.firm.name.trim()) out.push("Add the firm's legal name in Settings: an invoice is issued by the legal entity.");
  if (!m.firm.address.trim()) out.push("Add the firm's address in Settings.");
  if (!(m.bank.bankName && m.bank.bankAccount && m.bank.bankHolder)) out.push("Add the bank name, account number and account holder in Settings.");
  if (!m.client.name.trim()) out.push("The proposal has no client company.");
  if (!m.items.length || m.subtotal <= 0) out.push("Choose at least one instalment or month with an amount.");
  if (!/^INV\/\d{4}\/\d{2}\/\d{3,}$/.test(m.number || "")) out.push("The invoice number should look like INV/2026/12/001.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.date || "")) out.push("Choose the invoice date.");
  return out;
}

const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function invoiceHtml(m) {
  const L = (k, ...a) => pickL(typeof T[k] === "function" ? T[k](...a) : T[k], m.lang), mon = (v) => money(v, m.cur, m.lang === "en" ? "en" : "id");
  const words = m.lang === "bi" ? `${moneyWords(m.total, m.cur, "id")} / ${moneyWords(m.total, m.cur, "en")}` : moneyWords(m.total, m.cur, m.lang);
  const party = (title, x, extra = "") => `<div class="party"><h3>${esc(title)}</h3><b>${esc(x.name)}</b>${x.address ? `<br>${esc(x.address).replace(/\n/g, "<br>")}` : ""}${x.taxId ? `<br>${esc(L("taxId"))}: ${esc(x.taxId)}` : ""}${extra}</div>`;
  const subj = m.lang === "bi" ? [m.subject.id, m.subject.en].filter(Boolean).join(" / ") : m.subject[m.lang === "id" ? "id" : "en"];
  const rows = m.items.map((x) => `<tr><td>${esc(txt(x.label, m.lang))}${subj ? `<div class="sub">${esc(subj)}</div>` : ""}</td><td class="n">${esc(mon(x.amount))}</td></tr>`).join("");
  return `<!doctype html><html lang="${m.lang === "en" ? "en" : "id"}"><head><meta charset="utf-8"><title>${esc(m.number)} ${esc(m.client.name)}</title><style>
@page { size: A4; margin: 18mm; } body { font: 10pt/1.5 Inter, Arial, sans-serif; color: #111; max-width: 174mm; margin: 0 auto; padding: 10mm 0; }
.top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #EAB200; padding-bottom: 10pt; }
.lockup { font: 600 16pt Georgia, serif; } .lockup i { display: inline-block; width: 2px; height: 15pt; background: #C09200; margin: 0 8px -2px; } .lockup b { font: 600 7pt Arial; letter-spacing: .3em; text-transform: uppercase; }
h1 { font: 600 20pt Georgia, serif; margin: 0; text-align: right; } .meta { text-align: right; font-size: 9pt; color: #444; } .meta b { color: #111; }
.parties { display: grid; grid-template-columns: 1fr 1fr; gap: 20pt; margin: 16pt 0; } h3 { font-size: 8pt; text-transform: uppercase; letter-spacing: .08em; color: #6B6862; margin: 0 0 4pt; }
table { width: 100%; border-collapse: collapse; margin-top: 8pt; } th { text-align: left; font-size: 8pt; text-transform: uppercase; letter-spacing: .06em; color: #6B6862; border-bottom: 1px solid #C9C1B0; padding: 5pt 0; }
td { padding: 7pt 0; border-bottom: 1px solid #E3DED3; vertical-align: top; } .n { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; } .sub { font-size: 8.5pt; color: #6B6862; }
.sum td { border: 0; padding: 3pt 0; } .sum .tot td { border-top: 2px solid #111; font-weight: 700; padding-top: 6pt; } .words { font-style: italic; color: #333; margin: 6pt 0 14pt; }
.notes p { margin: 0 0 5pt; font-size: 9pt; } .sign { margin-top: 30pt; } .line { width: 60mm; border-top: 1px solid #111; margin-top: 40pt; padding-top: 3pt; font-size: 9pt; }
</style></head><body>
<div class="top"><div><div class="lockup">Metanoia<i></i><b>Advisory</b></div></div><div><h1>${esc(L("title"))}</h1><div class="meta">${esc(L("number"))}: <b>${esc(m.number)}</b><br>${esc(L("date"))}: ${esc(fmtDate(m.date, m.lang))}<br>${esc(L("due"))}: <b>${esc(fmtDate(m.due, m.lang))}</b>${m.ref ? `<br>${esc(L("ref"))}: ${esc(m.ref)}` : ""}</div></div></div>
<div class="parties">${party(L("from"), m.firm, `${m.firm.email ? `<br>${esc(m.firm.email)}` : ""}${m.firm.phone ? `<br>${esc(m.firm.phone)}` : ""}`)}${party(L("to"), m.client, m.client.contact ? `<br>${esc(L("attention"))}: ${esc(m.client.contact)}` : "")}</div>
<table><tr><th>${esc(L("desc"))}</th><th class="n">${esc(L("amount"))}</th></tr>${rows}</table>
<table class="sum">${m.vat ? `<tr><td>${esc(L("subtotal"))}</td><td class="n">${esc(mon(m.subtotal))}</td></tr><tr><td>${esc(L("vat"))} ${m.rate}%</td><td class="n">${esc(mon(m.vat))}</td></tr>` : ""}<tr class="tot"><td>${esc(L("total"))}</td><td class="n">${esc(mon(m.total))}</td></tr></table>
<p class="words">${esc(L("words"))}: ${esc(words)}</p>
<div class="notes"><h3>${esc(L("pay"))}</h3><p>${esc(L("payText", m.bank, fmtDate(m.due, "en"), fmtDate(m.due, "id")))}</p>${m.firm.email ? `<p>${esc(L("pph", m.firm.email))}</p>` : ""}${m.vat ? `<p>${esc(L("faktur"))}</p>` : ""}</div>
<div class="sign"><div class="line">${esc(m.signatory)}${m.signatoryTitle ? `, ${esc(m.signatoryTitle)}` : ""}<br>${esc(m.firm.name)}</div></div>
</body></html>`;
}
