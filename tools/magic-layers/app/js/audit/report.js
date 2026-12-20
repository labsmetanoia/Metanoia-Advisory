// Deck Auditor — the written report: one self-contained HTML file that prints cleanly to PDF, and a CSV of findings.
import { PILLAR_ID, SEV_ID, KIND_ID, STATUS_ID, ACTIONS_ID, idFinding } from "./id.js";
import { LOGO } from "./logo.js";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PILLAR = { structure: "Consulting structure", design: "Executive-grade design", numbers: "Numbers that match" };
const SEV = { high: "Fix", medium: "Check", low: "Polish" };
const KIND = { action: "Action title", label: "Label", topic: "Topic", missing: "No title", exempt: "Standard page", cover: "Cover or divider" };
export const labels = { PILLAR, SEV, KIND };

export function reportHtml(deck, result, { dismissed = new Set(), compare = null, ai = null, recon = null } = {}) {
  const ST = { differs: "Differs", missing: "Not found", found: "Value found", derived: "Derived", confirmed: "Confirmed" };
  const src = recon ? `<section><h2>Checked against the source <span>${esc(recon.sources.map((x) => x.name).join(", "))}</span></h2><p>${recon.summary.total} figures in the deck: ${recon.summary.confirmed} confirmed, ${recon.summary.derived} derived from the source, ${recon.summary.found} found by value only, ${recon.summary.differs} different, ${recon.summary.missing} not found.</p>${recon.items.some((i) => i.status === "differs" || i.status === "missing" || i.status === "found") ? `<table><tr><th>#</th><th>Figure in the deck</th><th>In the source</th></tr>${recon.items.filter((i) => i.status !== "confirmed" && i.status !== "derived").sort((a, b) => (a.status === "differs" ? 0 : 1) - (b.status === "differs" ? 0 : 1) || a.fact.slide - b.fact.slide).map((i) => `<tr class="${i.status === "differs" ? "k-label" : ""}"><td>${i.fact.slide}</td><td><strong>${esc(i.fact.raw)}</strong> ${esc(i.fact.context.slice(0, 110))}</td><td style="white-space:normal">${ST[i.status]}${i.source ? `: ${esc(i.status === "differs" ? i.sourceValue : i.note)} <span style="color:#6B6862">(${esc(i.source.source)}${i.source.at ? `, ${esc(i.source.at)}` : ""})</span>` : ""}</td></tr>`).join("")}</table>` : ""}</section>` : "";
  const open = result.findings.filter((f) => !dismissed.has(f.id)), today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const sec = (p) => { const fs = open.filter((f) => f.pillar === p); return `<section><h2>${PILLAR[p]} <span>${fs.length ? `${fs.length} finding${fs.length > 1 ? "s" : ""}` : "nothing found"}</span></h2>${fs.map((f) => `<article class="f f--${f.severity}"><header><b>${SEV[f.severity]}</b><h3>${esc(f.title)}</h3>${f.slides.length ? `<i>Slide${f.slides.length > 1 ? "s" : ""} ${esc(f.slides.slice(0, 14).join(", "))}${f.slides.length > 14 ? "…" : ""}</i>` : ""}</header><p>${esc(f.detail).replace(/\n/g, "<br>")}</p></article>`).join("") || '<p class="none">No issues detected by the automatic checks.</p>'}</section>`; };
  const storyline = deck.slides.filter((s) => !s.hidden).map((s) => `<tr class="k-${s.titleKind}"><td>${s.index}</td><td>${s.title ? esc(s.title.text) : "<em>no title</em>"}</td><td>${KIND[s.titleKind] || ""}</td></tr>`).join("");
  const mism = result.groups.filter((g) => g.status !== "match");
  const cmp = compare ? `<section><h2>Changes since the previous version <span>${esc(compare.name)}</span></h2><p>${compare.result.summary.changed} changed, ${compare.result.summary.added} added, ${compare.result.summary.removed} removed, ${compare.result.summary.moved} moved, ${compare.result.summary.same} unchanged. ${compare.result.summary.figures} figure${compare.result.summary.figures === 1 ? "" : "s"} changed.</p>${compare.result.pairs.filter((p) => p.status !== "same").map((p) => `<article class="c"><header><b>${p.status}</b><h3>${p.b ? `Slide ${p.b.index}` : `Was slide ${p.a.index}`}${p.a && p.b && p.a.index !== p.b.index ? ` (was ${p.a.index})` : ""}: ${esc(((p.b || p.a).title || { text: "untitled" }).text)}</h3></header>${p.figures.length ? `<p class="fig">${p.figures.map((f) => `${esc(f.from ?? "—")} → ${esc(f.to ?? "removed")}`).join(" · ")}</p>` : ""}${p.notes.length ? `<p>${esc(p.notes.join("; "))}</p>` : ""}<ul>${p.lines.filter((l) => l.op !== "same").slice(0, 30).map((l) => l.op === "edit" ? `<li>${l.words.map((w) => (w.op === "same" ? esc(w.text) : w.op === "ins" ? `<ins>${esc(w.text)}</ins>` : `<del>${esc(w.text)}</del>`)).join(" ")}</li>` : `<li><${l.op}>${esc(l.text)}</${l.op}></li>`).join("")}</ul></article>`).join("")}</section>` : "";
  const aiSec = ai ? `<section><h2>Storyline review <span>AI-assisted</span></h2><p>${esc(ai.summary)}</p>${(ai.observations || []).map((o) => `<article class="f f--medium"><header><b>Note</b><h3>${esc(o.title)}</h3></header><p>${esc(o.detail)}</p></article>`).join("")}${ai.rebuildFirst ? `<p><strong>Rebuild first:</strong> ${esc(ai.rebuildFirst.page)}. ${esc(ai.rebuildFirst.why)} Suggested title: “${esc(ai.rebuildFirst.actionTitle)}”</p>` : ""}</section>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Deck audit: ${esc(deck.name)}</title><style>
@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:14px/1.5 Inter,"Segoe UI",system-ui,sans-serif;color:#111;max-width:860px;margin:0 auto;padding:36px 28px;background:#FAF8F4}
h1{font:600 34px/1.1 Fraunces,Georgia,serif;letter-spacing:-.02em;margin:6px 0 4px}h2{font:600 21px Fraunces,Georgia,serif;margin:34px 0 12px;padding-bottom:8px;border-bottom:1px solid #E3DED3;display:flex;justify-content:space-between;align-items:baseline}h2 span{font:500 12px Inter,sans-serif;color:#6B6862}
.k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#7A5B00;font-weight:600}.meta{color:#6B6862;margin:0 0 22px}
.p{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.p div{background:#fff;border:1px solid #E3DED3;border-radius:10px;padding:14px 16px}.p b{display:block;font-size:12px;color:#6B6862;font-weight:600;margin-bottom:6px}.p strong{font:600 26px Fraunces,Georgia,serif}.p small{display:block;color:#6B6862}
.f,.c{background:#fff;border:1px solid #E3DED3;border-left:4px solid #C09200;border-radius:8px;padding:12px 16px;margin:10px 0;break-inside:avoid}.f--high{border-left-color:#B3402F}.f--low{border-left-color:#B9B4A8}
.f header,.c header{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.f header b,.c header b{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:#7A5B00}.f--high header b{color:#B3402F}.f--low header b{color:#6B6862}h3{font-size:14.5px;margin:0;flex:1 1 60%}header i{font-style:normal;color:#6B6862;font-size:12.5px}.f p,.c p{margin:6px 0 0;color:#333}.none{color:#6B6862}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #E3DED3;border-radius:8px}td,th{padding:7px 10px;border-bottom:1px solid #EEE7DA;text-align:left;vertical-align:top;font-size:13px}th{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#6B6862}td:first-child{width:36px;color:#6B6862}td:last-child{white-space:nowrap;color:#6B6862}.k-label td:last-child,.k-topic td:last-child,.k-missing td:last-child{color:#B3402F;font-weight:600}.k-action td:last-child{color:#2E6B3A}
ins{background:#DDF1DF;text-decoration:none}del{background:#FBE1DC;color:#8a2d20}.fig{font-weight:600}ul{margin:8px 0 0;padding-left:18px}li{margin:3px 0}footer{margin-top:40px;color:#6B6862;font-size:12px;border-top:1px solid #E3DED3;padding-top:12px}
@media print{body{background:#fff;padding:0}}</style></head><body>
<div class="k">Deck audit · Metanoia Advisory</div><h1>${esc(deck.name.replace(/\.(pptx|pdf)$/i, ""))}</h1>
<p class="meta">${today} · ${result.stats.slides} slides · ${result.stats.words.toLocaleString("en")} words · ${result.stats.figures} figures read · ${result.versions ? `two versions in one file (${result.versions.map((v) => `${v.lang === "id" ? "Indonesian" : "English"} ${v.from}–${v.to}`).join(", ")})` : result.lang === "id" ? "Indonesian" : "English"}${deck.kind === "pdf" ? " · audited from PDF (table, chart-data and typeface checks need the PowerPoint file)" : ""}</p>
<div class="p">${["numbers", "structure", "design"].map((p) => { const fs = open.filter((f) => f.pillar === p), c = (s) => fs.filter((f) => f.severity === s).length; return `<div><b>${PILLAR[p]}</b><strong>${fs.length}</strong><small>${c("high")} to fix · ${c("medium")} to check · ${c("low")} to polish</small></div>`; }).join("")}</div>
${sec("numbers")}${sec("structure")}${sec("design")}${aiSec}
<section><h2>The storyline, read from the titles alone <span>${result.stats.actionShare}% action titles</span></h2><table><tr><th>#</th><th>Title</th><th>Reads as</th></tr>${storyline}</table></section>
${mism.length ? `<section><h2>Figures shown more than once <span>${mism.length} to reconcile</span></h2><table><tr><th></th><th>Metric</th><th>Shown as</th></tr>${mism.map((g) => `<tr><td></td><td>${esc(g.label)}${g.periods.length ? ` (${esc(g.periods.join(", "))})` : ""}</td><td style="white-space:normal">${g.facts.map((f) => `${esc(f.raw)} <span style="color:#6B6862">(slide ${f.slide})</span>`).join(", ")}</td></tr>`).join("")}</table></section>` : ""}
${src}${cmp}
<footer>Produced by the Deck Auditor on this computer; the deck was not uploaded. Automatic checks find patterns, not meaning: a finding is a prompt to look, and a clean report does not replace a read-through.${dismissed.size ? ` ${dismissed.size} finding${dismissed.size > 1 ? "s were" : " was"} reviewed and set aside by the reviewer.` : ""}</footer></body></html>`;
}
export function findingsCsv(result, dismissed = new Set()) { const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`; return ["Pillar,Priority,Finding,Slides,Detail,Status"].concat(result.findings.map((f) => [PILLAR[f.pillar], SEV[f.severity], f.title, f.slides.join(" "), f.detail.replace(/\n/g, " / "), dismissed.has(f.id) ? "Set aside" : "Open"].map(q).join(","))).join("\r\n"); }

/* ---------- the client report: the Deck Audit as it is handed to a client ---------- */
// What to do about each kind of finding, in the words a client can act on.
export const ACTIONS = {
  mismatch: "Decide which figure is right, correct the others, and state the period and the basis the same way wherever it appears.",
  precision: "Choose one level of rounding for each figure and use it on every page.",
  growth: "Recalculate the rate from the two figures beside it, or correct the figure that is wrong. A reader will do this sum.",
  "total-row": "Recheck the rows and the total against the source; if a row is missing from the table, add it or relabel the total.",
  "total-col": "Recheck the cells and the total against the source.",
  "chart-total": "Open the chart's data and recheck the total bar against its parts.",
  shares: "Recalculate the shares from the source. If the gap is rounding, say so in a note under the exhibit.",
  headline: "Make the title and the exhibit agree: change the number in the title, or show the figure it quotes in the chart or table.",
  "no-source": "Add a source line under every exhibit: where the figures come from and the date they are as of.",
  restated: "Confirm which figure is right. If last quarter's figure was restated, say so on the page, for example in a note under the exhibit, so a reader comparing the two decks does not find it first.",
  "source-differs": "Check the figure against the source and correct whichever is wrong. If the deck is right, the source needs updating before the meeting.",
  "source-missing": "For each figure, note where it comes from. A figure nobody can trace should not go to a board.",
  "label-titles": "Rewrite each title as a full sentence that states what the page proves, so the deck can be followed from its titles alone.",
  "no-title": "Give every page a title that states its point.",
  "long-title": "Cut the title to one thought of two lines at most; move the qualification into the body.",
  "duplicate-title": "Give each page its own conclusion, or merge pages that make the same point.",
  "no-summary": "Add a summary page near the front that gives the answer and the request, so a reader can stop there.",
  "no-ask": "State the decision or the next steps on a page of their own.",
  dense: "Split the page, or move detail to an appendix. Keep what the reader needs to decide.",
  language: "Translate the page, or remove it if it was left over from the other language version.",
  "draft-marks": "Replace or remove every draft marker before the deck leaves the building.",
  "hidden-text": "Delete the text under the picture in the source file and export the PDF again, so that no earlier wording or figure travels with the deck.",
  "empty-placeholder": "Delete the empty placeholders.",
  fonts: "Set all text in the deck's own typefaces.",
  stretched: "Reset each picture's proportions and crop it to fit instead of dragging a side.",
  "low-res": "Replace each picture with a higher-resolution original, or show it smaller.",
  "page-number": "Number every page; a board refers to pages by number.",
  "title-size": "Set every title in the same size. Where a title was shrunk to fit, shorten it instead.",
  "title-position": "Put every title in the same place, so the deck does not jump when paged through.",
  "small-type": "Raise body text to a size that can be read on a shared screen, cutting words to make room.",
  "off-slide": "Bring the content back inside the page; anything past the edge is cut off in print and PDF.",
  margin: "Align text to the deck's left margin.",
};

// The words of the client report in each language. The findings themselves are restated by id.js for Indonesian.
const REPORT = {
  en: { locale: "en-GB", html: "en", pillar: PILLAR, sev: SEV, kind: KIND, actions: ACTIONS, status: { differs: "Differs", missing: "Not found", found: "Value found", derived: "Derived", confirmed: "Confirmed" },
    slide: (ns, more) => `Slide${ns.length > 1 || more ? "s" : ""} ${ns.join(", ")}${more ? "…" : ""}`, whole: "Whole deck", kicker: "Deck Audit", sample: "sample report",
    sampleNote: "This is a sample. The company, the deck and every figure in it are invented to show what a Deck Audit report looks like; the reviewer's notes are illustrative.",
    preparedFor: "Prepared for", purpose: "For", date: "Date", reviewedBy: "Reviewed by", slides: "Slides", read: (a, b, pdf) => `${a} slides, ${b} figures read${pdf ? " (from PDF)" : ""}`,
    view: "Our view", auto: (st, h, m, l) => `The deck has ${st.slides} slides and ${st.figures} figures. The review found ${h} point${h === 1 ? "" : "s"} to fix before it goes out, ${m} to check and ${l} to polish. ${st.actionShare}% of the titles state a conclusion.`,
    counts: (h, m, l) => `${h} to fix · ${m} to check · ${l} to polish`, fixFirst: "Fix before it goes out", points: (k) => `${k} point${k > 1 ? "s" : ""}`, rebuild: "The page to rebuild first",
    findings: (k) => (k ? `${k} finding${k > 1 ? "s" : ""}` : "nothing found"), none: "The review found nothing to raise here.", todo: "What to do.", note: "Our note.",
    lead: { numbers: "Every figure was compared with every other mention of it, with its own arithmetic and with the exhibit beside it.", structure: "The deck was read from its titles alone, the way a senior reader pages through it first.", design: "Each page was checked for anything that drifted from the deck's own system or was left over from drafting." },
    source: "Figures against the source", sourceLead: (x) => `${x.total} figures in the deck were looked up in the source: ${x.confirmed} confirmed, ${x.derived} derived from it, ${x.differs} different, ${x.found} found by value only, ${x.missing} not found.`, thSlide: "Slide", thDeck: "Figure in the deck", thSource: "In the source",
    story: "The storyline, title by title", storyShare: (x) => `${x}% state a conclusion`, thTitle: "Title", thReads: "Reads as", noTitle: "no title",
    changes: "Changes since the previous version", changesLead: (x) => `${x.changed} slides changed, ${x.added} added, ${x.removed} removed. ${x.figures} figure${x.figures === 1 ? "" : "s"} changed.`, added: "new", removed: "removed",
    how: "How this review was done", how1: (d) => `The deck was read by software that extracts every figure, title, typeface, picture and position from the file, and its findings were then reviewed by a person. ${d ? `${d} automatic finding${d > 1 ? "s were" : " was"} judged not to be an issue and left out. ` : ""}The file was processed on Metanoia Advisory's own computers and was not uploaded to any outside service.`,
    how2: (src) => `A Deck Audit reviews a presentation, not the accounts or the model behind it. It is not an audit, an assurance engagement or legal advice, and it does not confirm that the underlying figures are correct, only that the deck is consistent with itself${src ? " and with the source supplied" : ""}. Charts pasted as pictures carry no data and could be checked only by eye.`,
    practice: "Strategic Storytelling &amp; Corporate Communications", footFor: "Prepared for", confidential: "Confidential",
    period: "Results period", quarter: "Since last quarter", quarterLead: (n) => `This quarter's deck was compared with last quarter's (${n}). Figures for periods that both decks report were matched, and the automatic checks were run on both.`,
    thCounts: "Automatic findings, before review", thLast: "Last quarter", thThis: "This quarter", rows: ["To fix", "To check", "To polish"],
    restatedHead: "Figures for earlier periods that changed without a note", restatedNone: "Every figure for an earlier period that both decks report is the same, or is marked as restated.", changesQ: "Changes since last quarter's deck" },
  id: { locale: "id-ID", html: "id", pillar: PILLAR_ID, sev: SEV_ID, kind: KIND_ID, actions: ACTIONS_ID, status: STATUS_ID,
    slide: (ns, more) => `Slide ${ns.join(", ")}${more ? "…" : ""}`, whole: "Seluruh dek", kicker: "Audit Dek", sample: "contoh laporan",
    sampleNote: "Ini adalah contoh. Perusahaan, dek dan seluruh angka di dalamnya rekaan, untuk menunjukkan seperti apa laporan Audit Dek; catatan peninjau bersifat ilustratif.",
    preparedFor: "Disiapkan untuk", purpose: "Keperluan", date: "Tanggal", reviewedBy: "Ditinjau oleh", slides: "Slide", read: (a, b, pdf) => `${a} slide, ${b} angka dibaca${pdf ? " (dari PDF)" : ""}`,
    view: "Pandangan kami", auto: (st, h, m, l) => `Dek ini terdiri dari ${st.slides} slide dan ${st.figures} angka. Tinjauan menemukan ${h} hal yang harus diperbaiki sebelum dek dikirim, ${m} yang perlu diperiksa dan ${l} yang perlu dirapikan. ${st.actionShare}% judul menyatakan kesimpulan.`,
    counts: (h, m, l) => `${h} diperbaiki · ${m} diperiksa · ${l} dirapikan`, fixFirst: "Perbaiki sebelum dek dikirim", points: (k) => `${k} hal`, rebuild: "Halaman yang dibangun ulang lebih dulu",
    findings: (k) => (k ? `${k} temuan` : "tidak ada temuan"), none: "Tinjauan tidak menemukan hal yang perlu diangkat di sini.", todo: "Tindak lanjut.", note: "Catatan kami.",
    lead: { numbers: "Setiap angka dibandingkan dengan setiap penyebutannya, dengan perhitungannya sendiri dan dengan peraga di sampingnya.", structure: "Dek dibaca dari judulnya saja, seperti cara pembaca senior membolak-balik halamannya lebih dulu.", design: "Setiap halaman diperiksa untuk apa pun yang menyimpang dari sistem dek itu sendiri atau tertinggal dari penyusunan." },
    source: "Angka terhadap sumber", sourceLead: (x) => `${x.total} angka di dalam dek dicari di sumber: ${x.confirmed} sesuai, ${x.derived} diturunkan dari sumber, ${x.differs} berbeda, ${x.found} hanya nilainya yang ditemukan, ${x.missing} tidak ditemukan.`, thSlide: "Slide", thDeck: "Angka di dalam dek", thSource: "Di sumber",
    story: "Alur cerita, judul demi judul", storyShare: (x) => `${x}% menyatakan kesimpulan`, thTitle: "Judul", thReads: "Terbaca sebagai", noTitle: "tanpa judul",
    changes: "Perubahan sejak versi sebelumnya", changesLead: (x) => `${x.changed} slide berubah, ${x.added} ditambahkan, ${x.removed} dihapus. ${x.figures} angka berubah.`, added: "baru", removed: "dihapus",
    how: "Bagaimana tinjauan ini dilakukan", how1: (d) => `Dek dibaca oleh perangkat lunak yang mengambil setiap angka, judul, jenis huruf, gambar dan posisi dari berkasnya, lalu temuannya ditelaah oleh seorang peninjau. ${d ? `${d} temuan otomatis dinilai bukan masalah dan tidak dicantumkan. ` : ""}Berkas diproses di komputer Metanoia Advisory sendiri dan tidak diunggah ke layanan pihak luar mana pun.`,
    how2: (src) => `Audit Dek meninjau presentasi, bukan pembukuan atau model di baliknya. Ini bukan audit, perikatan asurans, maupun nasihat hukum, dan tidak memastikan bahwa angka dasarnya benar; hanya bahwa dek konsisten dengan dirinya sendiri${src ? " dan dengan sumber yang diberikan" : ""}. Grafik yang ditempel sebagai gambar tidak membawa data dan hanya dapat diperiksa secara visual.`,
    practice: "Strategic Storytelling &amp; Komunikasi Korporat", footFor: "Disiapkan untuk", confidential: "Rahasia",
    period: "Periode hasil", quarter: "Sejak triwulan lalu", quarterLead: (n) => `Dek triwulan ini dibandingkan dengan dek triwulan lalu (${n}). Angka untuk periode yang dilaporkan kedua dek dicocokkan, dan pemeriksaan otomatis dijalankan pada keduanya.`,
    thCounts: "Temuan otomatis, sebelum ditelaah", thLast: "Triwulan lalu", thThis: "Triwulan ini", rows: ["Diperbaiki", "Diperiksa", "Dirapikan"],
    restatedHead: "Angka periode sebelumnya yang berubah tanpa catatan", restatedNone: "Setiap angka periode sebelumnya yang dilaporkan kedua dek tetap sama, atau ditandai sebagai disajikan kembali.", changesQ: "Perubahan sejak dek triwulan lalu" },
};

export function clientReportHtml(deck, result, { dismissed = new Set(), notes = {}, client = {}, recon = null, compare = null } = {}) {
  const T = REPORT[client.lang === "id" ? "id" : "en"], inId = T === REPORT.id, tx = (f) => (inId ? idFinding(f) : f);
  const open = result.findings.filter((f) => !dismissed.has(f.id)), date = client.date || new Date().toLocaleDateString(T.locale, { day: "numeric", month: "long", year: "numeric" });
  const title = (client.deckTitle || deck.name.replace(/\.(pptx|pdf)$/i, "")).trim(), n = (s) => open.filter((f) => f.severity === s).length, slides = (f) => (f.slides.length ? T.slide(f.slides.slice(0, 14), f.slides.length > 14) : T.whole);
  const row = (k, v) => (v ? `<tr><th>${k}</th><td>${esc(v)}</td></tr>` : "");
  const finding = (f) => { const t = tx(f); return `<article class="f f--${f.severity}"><header><b>${T.sev[f.severity]}</b><h3>${esc(t.title)}</h3><i>${slides(f)}</i></header><p>${esc(t.detail).replace(/\n/g, "<br>")}</p>${T.actions[f.code] ? `<p class="do"><strong>${T.todo}</strong> ${esc(T.actions[f.code])}</p>` : ""}${notes[f.id] ? `<p class="note"><strong>${T.note}</strong> ${esc(notes[f.id]).replace(/\n/g, "<br>")}</p>` : ""}</article>`; };
  const sec = (p) => { const fs = open.filter((f) => f.pillar === p); return `<section><h2>${T.pillar[p]} <span>${T.findings(fs.length)}</span></h2><p class="lead">${T.lead[p]}</p>${fs.map(finding).join("") || `<p class="none">${T.none}</p>`}</section>`; };
  const high = open.filter((f) => f.severity === "high");
  const inSource = (i) => `${T.status[i.status]}${i.source ? `${i.status === "differs" ? `: ${esc(i.sourceValue)}` : inId ? "" : `: ${esc(i.note)}`} <em>(${esc(i.source.at || i.source.source)})</em>` : ""}`;
  const src = recon ? `<section><h2>${T.source} <span>${esc(recon.sources.map((x) => x.name).join(", "))}</span></h2><p class="lead">${T.sourceLead(recon.summary)}</p>${recon.items.some((i) => i.status !== "confirmed" && i.status !== "derived") ? `<table><tr><th>${T.thSlide}</th><th>${T.thDeck}</th><th>${T.thSource}</th></tr>${recon.items.filter((i) => i.status !== "confirmed" && i.status !== "derived").sort((a, b) => (a.status === "differs" ? 0 : 1) - (b.status === "differs" ? 0 : 1) || a.fact.slide - b.fact.slide).map((i) => `<tr class="${i.status === "differs" ? "bad" : ""}"><td>${i.fact.slide}</td><td><strong>${esc(i.fact.raw)}</strong> ${esc(i.fact.context.slice(0, 110))}</td><td>${inSource(i)}</td></tr>`).join("")}</table>` : ""}</section>` : "";
  const q = compare && compare.kind === "quarter", rs = q ? open.filter((f) => f.code === "restated") : [];
  const qtr = q ? `<section><h2>${T.quarter} <span>${esc(compare.name)}</span></h2><p class="lead">${T.quarterLead(esc(compare.name))}</p>${compare.before && compare.after ? `<table><tr><th>${T.thCounts}</th><th>${T.thLast}</th><th>${T.thThis}</th></tr>${["high", "medium", "low"].map((k, i) => `<tr><td style="width:auto">${T.rows[i]}</td><td>${compare.before[k]}</td><td>${compare.after[k]}</td></tr>`).join("")}</table>` : ""}<h3 style="margin:16px 0 6px">${T.restatedHead}</h3>${rs.length ? `<ul class="pri" style="list-style:disc">${rs.map((f) => `<li>${esc(tx(f).title)} <i>(${slides(f).toLowerCase()})</i></li>`).join("")}</ul>` : `<p class="none">${T.restatedNone}</p>`}</section>` : "";
  const cmp = compare ? `<section><h2>${q ? T.changesQ : T.changes} <span>${esc(compare.name)}</span></h2><p class="lead">${T.changesLead(compare.result.summary)}</p>${compare.result.pairs.filter((p) => p.figures.length).map((p) => `<p><strong>Slide ${p.b ? p.b.index : p.a.index}.</strong> ${p.figures.map((f) => `${esc(f.from ?? T.added)} → ${esc(f.to ?? T.removed)}`).join(" · ")}</p>`).join("")}</section>` : "";
  return `<!doctype html><html lang="${T.html}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${T.kicker}: ${esc(title)}</title><style>
@page{size:A4;margin:17mm 16mm}*{box-sizing:border-box}body{font:13.5px/1.55 Inter,"Segoe UI",system-ui,sans-serif;color:#111;max-width:820px;margin:0 auto;padding:40px 28px;background:#FAF8F4}
.sample{margin:16px 0 0;padding:9px 12px;background:#FBF3D8;border-radius:6px;font-size:12.5px;color:#4a4332}.cover{padding:8px 0 26px;border-bottom:2px solid #C09200;margin-bottom:26px}.brand{line-height:0}.brand svg{display:block;height:27px;width:auto}
.k{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#7A5B00;font-weight:600;margin-top:34px}h1{font:600 36px/1.1 Fraunces,Georgia,serif;letter-spacing:-.02em;margin:8px 0 18px}
.meta{border-collapse:collapse;border:0;background:none;width:auto}.meta th{font:600 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#6B6862;text-align:left;padding:3px 22px 3px 0;border:0;width:auto;white-space:nowrap}.meta td{padding:3px 0;border:0;font-size:14px;color:#111;white-space:normal;width:auto}
h2{font:600 21px Fraunces,Georgia,serif;margin:34px 0 6px;padding-bottom:8px;border-bottom:1px solid #E3DED3;display:flex;justify-content:space-between;align-items:baseline;break-after:avoid}h2 span{font:500 12px Inter,sans-serif;color:#6B6862}
.lead{color:#44423E;margin:8px 0 12px}.view{font-size:15.5px;line-height:1.6;margin:0 0 16px;white-space:pre-line}
.p{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0 4px}.p div{background:#fff;border:1px solid #E3DED3;border-radius:10px;padding:13px 15px}.p b{display:block;font-size:11.5px;color:#6B6862;font-weight:600;margin-bottom:5px}.p strong{font:600 26px Fraunces,Georgia,serif}.p small{display:block;color:#6B6862}
.pri{margin:0;padding-left:20px}.pri li{margin:6px 0}.pri i{font-style:normal;color:#6B6862}
.box{background:#fff;border:1px solid #E3DED3;border-left:4px solid #111;border-radius:8px;padding:13px 16px;margin:10px 0}
.f{background:#fff;border:1px solid #E3DED3;border-left:4px solid #C09200;border-radius:8px;padding:12px 16px;margin:10px 0;break-inside:avoid}.f--high{border-left-color:#B3402F}.f--low{border-left-color:#B9B4A8}
.f header{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.f header b{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:#7A5B00}.f--high header b{color:#B3402F}.f--low header b{color:#6B6862}h3{font-size:14.5px;margin:0;flex:1 1 60%}header i{font-style:normal;color:#6B6862;font-size:12.5px}.f p{margin:6px 0 0;color:#333}.f .do{color:#111}.f .note{background:#FBF3DA;border-radius:6px;padding:8px 10px;color:#111}.none{color:#6B6862}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #E3DED3}td,th{padding:7px 10px;border-bottom:1px solid #EEE7DA;text-align:left;vertical-align:top;font-size:12.5px}th{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#6B6862}td:first-child{width:44px;color:#6B6862}tr.bad td:last-child,.k-label td:last-child,.k-topic td:last-child,.k-missing td:last-child{color:#B3402F;font-weight:600}.k-action td:last-child{color:#2E6B3A}td em{font-style:normal;color:#6B6862}
footer{margin-top:40px;color:#6B6862;font-size:11.5px;border-top:1px solid #E3DED3;padding-top:12px}
@media print{body{background:#fff;padding:0;max-width:none}.f,.box,.p div{box-shadow:none}}</style></head><body>
<div class="cover"><div class="brand">${LOGO}</div><div class="k">${T.kicker}${client.period ? ` · ${esc(client.period)}` : ""}${client.sample ? ` · ${T.sample}` : ""}</div><h1>${esc(title)}</h1>
<table class="meta">${row(T.preparedFor, client.client)}${row(T.purpose, client.purpose)}${row(T.period, client.period)}${row(T.date, date)}${row(T.reviewedBy, client.reviewer)}${row(T.slides, T.read(result.stats.slides, result.stats.figures, deck.kind === "pdf"))}</table>${client.sample ? `<p class="sample">${T.sampleNote}</p>` : ""}</div>
<section><h2 style="margin-top:0">${T.view}</h2><p class="view">${esc((client.overall || "").trim() || T.auto(result.stats, n("high"), n("medium"), n("low")))}</p>
<div class="p">${["numbers", "structure", "design"].map((p) => { const fs = open.filter((f) => f.pillar === p), c = (s) => fs.filter((f) => f.severity === s).length; return `<div><b>${T.pillar[p]}</b><strong>${fs.length}</strong><small>${T.counts(c("high"), c("medium"), c("low"))}</small></div>`; }).join("")}</div></section>
${high.length ? `<section><h2>${T.fixFirst} <span>${T.points(high.length)}</span></h2><ol class="pri">${high.map((f) => `<li>${esc(tx(f).title)} <i>(${slides(f).toLowerCase()})</i></li>`).join("")}</ol></section>` : ""}
${qtr}
${(client.rebuild || "").trim() ? `<section><h2>${T.rebuild}</h2><div class="box"><strong>${esc(client.rebuild)}</strong>${client.rebuildWhy ? `<p style="margin:6px 0 0">${esc(client.rebuildWhy).replace(/\n/g, "<br>")}</p>` : ""}</div></section>` : ""}
${sec("numbers")}${src}
${sec("structure")}
<section><h2>${T.story} <span>${T.storyShare(result.stats.actionShare)}</span></h2><table><tr><th>#</th><th>${T.thTitle}</th><th>${T.thReads}</th></tr>${deck.slides.filter((s) => !s.hidden).map((s) => `<tr class="k-${s.titleKind}"><td>${s.index}</td><td>${s.title ? esc(s.title.text) : `<em>${T.noTitle}</em>`}</td><td>${T.kind[s.titleKind] || ""}</td></tr>`).join("")}</table></section>
${sec("design")}${cmp}
<section><h2>${T.how}</h2><p class="lead">${T.how1(dismissed.size)}</p><p class="lead">${T.how2(Boolean(recon))}</p></section>
<footer>Metanoia Advisory · ${T.practice}${client.client ? ` · ${T.footFor} ${esc(client.client)}` : ""} · ${T.confidential}</footer></body></html>`;
}
