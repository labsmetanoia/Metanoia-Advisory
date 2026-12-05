// The results calendar for a retainer proposal: one step per reporting moment in the twelve months from the start date,
// from the client's financial year end, using the disclosure calendar's rules (via the Pipeline model). The dates are
// the latest dates those rules allow; a client usually reports earlier, so the steps say "by".
import { windows, INDICATIVE } from "../pipeline/model.js";

const B = (en, id) => ({ en, id });
const MOMENT_ID = { "Full-year results": "Laporan keuangan tahunan", "Annual report": "Laporan tahunan", "AGM and public expose": "RUPS tahunan dan public expose", "Half-year results": "Laporan keuangan tengah tahunan", "First-quarter results": "Laporan keuangan triwulan pertama", "Nine-month results": "Laporan keuangan sembilan bulan" };
const DECK = { "AGM and public expose": B("AGM and public-expose deck", "Dek RUPS dan public expose") };
const fmt = (iso, lang) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const plusMonths = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + n, d)); return t.toISOString().slice(0, 10); };

export function seasonSteps(fyeMonth, start) {
  const end = plusMonths(start, 12), list = windows({ fyeMonth }, start, 8).filter((w) => w.date < end && w.id !== "annual-report");   // the annual report is a separate engagement
  return list.map((w) => ({
    title: B(DECK[w.moment]?.en || `${w.moment} deck`, DECK[w.moment]?.id || `Dek ${(MOMENT_ID[w.moment] || w.moment).replace(/^./, (c) => c.toLowerCase())}`),
    text: B(`Storyboard sign-off about three weeks before release; final deck reconciled to the released figures. The ${w.moment.toLowerCase().replace(/^agm/, "AGM")} is due by ${fmt(w.date, "en")} under the usual reporting calendar.`,
      `Persetujuan storyboard sekitar tiga minggu sebelum rilis; dek final terekonsiliasi dengan angka yang dirilis. ${MOMENT_ID[w.moment] || w.moment} jatuh paling lambat ${fmt(w.date, "id")} menurut kalender pelaporan yang lazim.`),
    when: B(`By ${fmt(w.date, "en")}`, `Paling lambat ${fmt(w.date, "id")}`), due: w.date }));
}
export const SEASON_NOTE = B("Dates in the schedule are the latest dates under the usual reporting calendar; each deck follows your own release dates, which we confirm at set-up.",
  "Tanggal dalam jadwal adalah tanggal paling lambat menurut kalender pelaporan yang lazim; setiap dek mengikuti tanggal rilis Anda sendiri, yang kami konfirmasi pada tahap persiapan.");
export { INDICATIVE };
