// Prospect note — a private one-page note to a listed company about its own public deck: what a reader takes from the
// titles, up to three observations, and how the firm could help. No page code, so the tests can run it in Node.
//
// Only the Auditor's structural checks are used (titles, summary, density, sources, language). Its number checks are
// left out on purpose: telling a listed company, unprompted, that its published figures do not add up is a claim the
// firm must never make on an automatic reading. Every observation is shown for the user to check against the deck.

const B = (en, id) => ({ en, id });
const pages = (list, lang) => { const a = [...new Set(list)].sort((x, y) => x - y); const s = a.length > 1 ? `${a.slice(0, -1).join(", ")}${lang === "id" ? " dan " : " and "}${a.at(-1)}` : String(a[0] ?? ""); return `${lang === "id" ? (a.length > 1 ? "halaman" : "halaman") : a.length > 1 ? "pages" : "page"} ${s}`; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const q = (t, lang) => (lang === "id" ? `“${t}”` : `“${t}”`);

// The titles in order, marked conclusion or topic (cover and exempt pages left out).
export function storyline(deck) {
  return deck.slides.filter((s) => !s.hidden && s.title && s.title.text && !["cover", "exempt", "missing"].includes(s.titleKind))
    .map((s) => ({ page: s.index, title: s.title.text.replace(/\s+/g, " ").trim(), action: s.titleKind === "action" }));
}

// Observations the note can make, best first. Each: { code, headline: {en,id}, text: {en,id}, pages: [] }.
export function candidates(deck, result) {
  const lang = result.lang || deck.lang || "en", other = lang === "en" ? B("Indonesian", "bahasa Indonesia") : B("English", "bahasa Inggris");
  const story = storyline(deck), topics = story.filter((t) => !t.action), byCode = (c) => result.findings.filter((f) => f.code === c), out = [];
  if (story.length >= 4 && topics.length / story.length > 0.3) {
    const ex = topics.slice(0, 2), exEn = ex.map((t) => `${q(t.title)} (page ${t.page})`).join(" and "), exId = ex.map((t) => `${q(t.title)} (halaman ${t.page})`).join(" dan ");
    out.push({ code: "label-titles", pages: topics.map((t) => t.page),
      headline: B(`${topics.length} of ${story.length} titles name a topic rather than a conclusion`, `${topics.length} dari ${story.length} judul menyebut topik, bukan kesimpulan`),
      text: B(`For example ${exEn}. A reader who pages through the deck by its titles, as most directors and analysts do first, learns the agenda but not the argument. Written as conclusions (what moved and why, what is now true, what it means), the titles alone would carry the story.`,
        `Misalnya ${exId}. Pembaca yang membolak-balik dek melalui judulnya, seperti yang biasa dilakukan direktur dan analis lebih dulu, hanya mengetahui agendanya, bukan argumennya. Jika ditulis sebagai kesimpulan (apa yang bergerak dan mengapa, apa yang kini berlaku, apa artinya), judulnya saja sudah membawa cerita.`) });
  }
  if (byCode("no-summary").length) out.push({ code: "no-summary", pages: [],
    headline: B("The main message waits until later in the deck", "Pesan utama baru muncul di bagian belakang dek"),
    text: B("None of the first four pages summarises the message. A reader who stops after page three, as many do, leaves without it. One page of key messages after the cover answers that.", "Tidak satu pun dari empat halaman pertama merangkum pesannya. Pembaca yang berhenti setelah halaman ketiga, seperti banyak pembaca, pergi tanpa pesan itu. Satu halaman pesan utama setelah sampul menjawabnya.") });
  for (const f of byCode("dense")) out.push({ code: "dense", pages: f.slides,
    headline: B(`${f.slides.length} page${f.slides.length > 1 ? "s carry" : " carries"} more than 150 words`, `${f.slides.length} halaman memuat lebih dari 150 kata`),
    text: B(`${cap(pages(f.slides, "en"))}. Shown on a screen while someone speaks, a page with this much text is read instead of listened to. The detail can move to an appendix or to the annual report.`, `${cap(pages(f.slides, "id"))}. Ditampilkan di layar sambil seseorang berbicara, halaman dengan teks sebanyak ini dibaca, bukan didengarkan. Rinciannya dapat dipindahkan ke lampiran atau ke laporan tahunan.`) });
  for (const f of byCode("no-source")) out.push({ code: "no-source", pages: f.slides,
    headline: B(`${f.slides.length} data page${f.slides.length > 1 ? "s have" : " has"} no source line`, `${f.slides.length} halaman data tanpa baris sumber`),
    text: B(`${cap(pages(f.slides, "en"))} show${f.slides.length > 1 ? "" : "s"} charts, tables or figures without a source. An analyst who wants to reuse a figure has to ask where it comes from; one line naming the source makes it quotable.`, `${cap(pages(f.slides, "id"))} menampilkan grafik, tabel atau angka tanpa sumber. Analis yang ingin memakai ulang angka itu harus bertanya asalnya; satu baris yang menyebut sumbernya membuat angka itu dapat dikutip.`) });
  if (byCode("no-ask").length) out.push({ code: "no-ask", pages: [],
    headline: B("No page says what comes next", "Tidak ada halaman yang menyatakan langkah berikutnya"),
    text: B("No title names an outlook, a plan or next steps. Investors read a public expose for direction; a closing page that states it gives them the line to quote.", "Tidak ada judul yang menyebut prospek, rencana atau langkah berikutnya. Investor membaca public expose untuk mengetahui arah; halaman penutup yang menyatakannya memberi mereka kalimat untuk dikutip.") });
  for (const f of byCode("language")) out.push({ code: "language", pages: f.slides,
    headline: B(`${f.slides.length} page${f.slides.length > 1 ? "s are" : " is"} in ${other.en}`, `${f.slides.length} halaman dalam ${other.id}`),
    text: B(`${cap(pages(f.slides, "en"))}. If the deck also exists in ${other.en}, ${f.slides.length > 1 ? "these may be pages" : "this may be a page"} left over from that version.`, `${cap(pages(f.slides, "id"))}. Jika dek ini juga tersedia dalam ${other.id}, halaman ini mungkin tertinggal dari versi tersebut.`) });
  for (const f of byCode("duplicate-title")) { const t = deck.slides.find((s) => s.index === f.slides[0])?.title?.text || ""; out.push({ code: "duplicate-title", pages: f.slides,
    headline: B("The same title on more than one page", "Judul yang sama di lebih dari satu halaman"),
    text: B(`${q(t.slice(0, 90))} appears on ${pages(f.slides, "en")}. Each page should make its own point; if one point runs over several pages, the titles can say what each adds.`, `${q(t.slice(0, 90))} muncul di ${pages(f.slides, "id")}. Setiap halaman sebaiknya menyampaikan pokoknya sendiri; jika satu pokok berlanjut di beberapa halaman, judulnya dapat menyebut apa yang ditambahkan masing-masing.`) }); }
  for (const f of byCode("long-title")) out.push({ code: "long-title", pages: f.slides,
    headline: B(`${f.slides.length} title${f.slides.length > 1 ? "s run" : " runs"} past two lines`, `${f.slides.length} judul lebih dari dua baris`),
    text: B(`${cap(pages(f.slides, "en"))}. Past about 24 words a title stops reading as one thought; the rest belongs on the page.`, `${cap(pages(f.slides, "id"))}. Lebih dari sekitar 24 kata, judul tidak lagi terbaca sebagai satu gagasan; sisanya lebih tepat di halaman.`) });
  return out;
}

export const LABELS = {
  en: { title: (c) => `${c}: what a reader takes from the deck's titles`, privateFor: "Private note for", prepared: "Prepared by Metanoia Advisory from", published: "published", story: "The story told by the titles", storyLead: (a, n) => (a === n ? `All ${n} titles state a conclusion.` : !a ? `All ${n} titles name a topic; none states a conclusion.` : `${a} of ${n} titles state a conclusion; the others name a topic.`), conclusion: "conclusion", topic: "topic",
    obs: (n) => (n === 1 ? "One observation" : n === 2 ? "Two observations" : "Three observations"), timing: "Timing", timingText: (m, d, by) => `Your next ${m.replace(/^([A-Z])(?=[a-z])/, (c) => c.toLowerCase())} falls by ${d} on the usual reporting calendar. If it would help, the time to start on that deck is around ${by}.`,
    help: "How we could help", helpText: "A Deck Audit: a written report on the deck's storyline, numbers and design, in Indonesian or English, and a 45-minute session with the team that prepared it. The fee is fixed and agreed before work starts.", more: "More about the Deck Audit", disclaimer: "Prepared from a publicly available document, without access to the company. It is not an audit, and it does not assess the company's financial information or its disclosures.", opening: (d) => `We read your ${d || "public presentation"} the way a director or an analyst usually reads a deck first: by its page titles. Below is what that first reading gives, and what we would change. It is based only on the public document.` },
  id: { title: (c) => `${c}: apa yang ditangkap pembaca dari judul-judul dek`, privateFor: "Catatan pribadi untuk", prepared: "Disusun oleh Metanoia Advisory dari", published: "dipublikasikan", story: "Cerita yang disampaikan judulnya", storyLead: (a, n) => (a === n ? `Seluruh ${n} judul menyatakan kesimpulan.` : !a ? `Seluruh ${n} judul menyebut topik; tidak satu pun menyatakan kesimpulan.` : `${a} dari ${n} judul menyatakan kesimpulan; sisanya menyebut topik.`), conclusion: "kesimpulan", topic: "topik",
    obs: (n) => (n === 1 ? "Satu pengamatan" : n === 2 ? "Dua pengamatan" : "Tiga pengamatan"), timing: "Waktu", timingText: (m, d, by) => `${m} Anda berikutnya jatuh paling lambat ${d} menurut kalender pelaporan yang lazim. Jika bermanfaat, waktu untuk mulai menyiapkan deknya adalah sekitar ${by}.`,
    help: "Bagaimana kami dapat membantu", helpText: "Audit Dek: laporan tertulis tentang alur cerita, angka dan desain dek, dalam bahasa Indonesia atau Inggris, serta sesi pembahasan 45 menit bersama tim yang menyusunnya. Biayanya tetap dan disepakati sebelum pekerjaan dimulai.", more: "Selengkapnya tentang Audit Dek", disclaimer: "Disusun dari dokumen yang tersedia untuk publik, tanpa akses ke perusahaan. Catatan ini bukan audit, dan tidak menilai informasi keuangan maupun keterbukaan informasi perusahaan.", opening: (d) => `Kami membaca ${d || "presentasi publik"} Anda seperti cara direktur atau analis biasanya membaca dek lebih dulu: melalui judul halamannya. Berikut apa yang diberikan bacaan pertama itu, dan apa yang akan kami ubah. Catatan ini hanya didasarkan pada dokumen publik.` },
};
const MOMENT_ID = { "Full-year results": "Laporan keuangan tahunan", "Annual report": "Laporan tahunan", "AGM and public expose": "RUPS tahunan dan public expose", "Half-year results": "Laporan keuangan tengah tahunan", "First-quarter results": "Laporan keuangan triwulan pertama", "Nine-month results": "Laporan keuangan sembilan bulan" };
const fmt = (iso, lang) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");
export const deckAuditUrl = (lang) => `https://www.metanoiaadvisors.com/${lang === "id" ? "id/storytelling-strategis/audit-dek" : "en/strategic-storytelling/deck-audit"}/`;

// The note as plain blocks, for the HTML, the Word file and the email text.
// f: { lang, company, recipient, role, deck, where, date, opening, help, sender, senderTitle, senderEmail, window: { moment, date, approachBy } | null }
export function noteBlocks(f, story, obs) {
  const L = LABELS[f.lang === "id" ? "id" : "en"], lang = f.lang === "id" ? "id" : "en", out = [];
  out.push({ t: "title", text: L.title(f.company.trim()) });
  out.push({ t: "meta", text: [`${L.privateFor} ${[f.recipient, f.role].filter((x) => x && x.trim()).join(", ") || f.company}`, fmt(f.date, lang), `${L.prepared} ${f.deck || "—"}${f.where ? `, ${L.published} ${f.where}` : ""}`].filter(Boolean).join(" · ") });
  out.push({ t: "p", text: (f.opening || "").trim() || L.opening(f.deck) });
  if (story.length) { const shown = story.slice(0, 12); out.push({ t: "h", text: L.story }); out.push({ t: "p", text: L.storyLead(story.filter((s) => s.action).length, story.length) });
    out.push({ t: "story", items: shown.map((s) => ({ page: s.page, text: s.title, mark: s.action ? L.conclusion : L.topic, action: s.action })), more: story.length - shown.length }); }
  if (obs.length) { out.push({ t: "h", text: L.obs(obs.length) }); obs.forEach((o, i) => out.push({ t: "obs", n: i + 1, headline: o.headline[lang], text: o.text[lang] })); }
  if (f.window && f.window.date) { out.push({ t: "h", text: L.timing }); out.push({ t: "p", text: L.timingText(lang === "id" ? MOMENT_ID[f.window.moment] || f.window.moment : f.window.moment, fmt(f.window.date, lang), fmt(f.window.approachBy, lang)) }); }
  out.push({ t: "h", text: L.help }); out.push({ t: "p", text: (f.help || "").trim() || L.helpText }); out.push({ t: "link", text: L.more, url: deckAuditUrl(lang) });
  out.push({ t: "sign", lines: [f.sender, f.senderTitle, "Metanoia Advisory", f.senderEmail, "www.metanoiaadvisors.com"].filter((x) => x && String(x).trim()) });
  out.push({ t: "small", text: L.disclaimer });
  return out;
}

// What stops the note going out, and advice.
export function problems(f, story, obs, checked) {
  const out = [];
  if (!f.hasDeck) out.push({ level: "error", text: "Open the company's public deck (PowerPoint or PDF)." });
  if (!(f.company || "").trim()) out.push({ level: "error", text: "Name the company." });
  if (!(f.recipient || "").trim()) out.push({ level: "warn", text: "Address the note to a person: the Corporate Secretary or the head of investor relations." });
  if (!(f.deck || "").trim()) out.push({ level: "error", text: "Say which deck the note is about (for example: Public expose 2026 presentation)." });
  if (!(f.sender || "").trim()) out.push({ level: "error", text: "Add your name under From." });
  if (obs.length > 3) out.push({ level: "error", text: "Keep to three observations: the note is one page." });
  if (f.hasDeck && obs.length < 2) out.push({ level: "warn", text: "Fewer than two observations. The deck may not need us; consider not sending, or write to the company about something else." });
  if (f.hasDeck && story.length < 4) out.push({ level: "warn", text: "Few page titles could be read. If the deck is a PDF of pictures, the titles list may be wrong: check it or leave it out." });
  if (f.window && f.window.date && f.indicative) out.push({ level: "warn", text: "The timing paragraph uses the usual reporting deadlines, not this company's own dates, and the rules behind them are still to be checked. Confirm the date or leave the paragraph out." });
  if (f.hasDeck && !checked) out.push({ level: "error", text: "Tick the box once you have checked each observation against the page it cites." });
  return out;
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function noteHtml(blocks, lang = "en") {
  const body = blocks.map((b) => { switch (b.t) {
    case "title": return `<h1>${esc(b.text)}</h1>`; case "meta": return `<p class="meta">${esc(b.text)}</p>`; case "p": return `<p>${esc(b.text)}</p>`; case "h": return `<h2>${esc(b.text)}</h2>`;
    case "story": return `<ol class="story">${b.items.map((x) => `<li class="${x.action ? "is-c" : "is-t"}"><span class="pg">${x.page}</span><span class="tx">${esc(x.text)}</span><span class="mk">${esc(x.mark)}</span></li>`).join("")}${b.more ? `<li class="more">+ ${b.more}</li>` : ""}</ol>`;
    case "obs": return `<div class="obs"><b>${b.n}. ${esc(b.headline)}</b><p>${esc(b.text)}</p></div>`;
    case "link": return `<p><a href="${esc(b.url)}">${esc(b.text)}: ${esc(b.url.replace(/^https:\/\//, ""))}</a></p>`;
    case "sign": return `<p class="sign">${b.lines.map(esc).join("<br>")}</p>`; case "small": return `<p class="small">${esc(b.text)}</p>`; default: return ""; } }).join("\n");
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(blocks[0]?.text || "Note")}</title><style>
@page { size: A4; margin: 16mm 18mm; } body { font: 10.5pt/1.5 Inter, Arial, sans-serif; color: #111; max-width: 174mm; margin: 0 auto; padding: 8mm 0; background: #fff; }
.lockup { font: 600 17pt Georgia, serif; } .lockup i { display: inline-block; width: 2px; height: 16pt; background: #C09200; margin: 0 9px -2px; } .lockup b { font: 600 7.5pt Inter, Arial, sans-serif; letter-spacing: .3em; text-transform: uppercase; }
h1 { font: 600 19pt/1.2 Georgia, serif; margin: 14pt 0 4pt; } .meta { color: #6B6862; font-size: 9pt; border-bottom: 2px solid #EAB200; padding-bottom: 8pt; }
h2 { font: 600 12pt Georgia, serif; margin: 14pt 0 4pt; } p { margin: 0 0 6pt; } .story { list-style: none; padding: 0; margin: 4pt 0 8pt; font-size: 9.5pt; }
.story li { display: grid; grid-template-columns: 22pt 1fr auto; gap: 8pt; padding: 3pt 0; border-bottom: 1px solid #E3DED3; } .story .pg { color: #6B6862; } .story .mk { font-size: 8pt; text-transform: uppercase; letter-spacing: .06em; color: #6B6862; } .story .is-c .mk { color: #2E6B3A; } .story .more { color: #6B6862; display: block; }
.obs { border-left: 3px solid #EAB200; padding: 2pt 0 2pt 10pt; margin: 0 0 8pt; } .obs p { margin: 2pt 0 0; } a { color: #111; text-decoration-color: #EAB200; }
.sign { margin-top: 12pt; } .small { font-size: 8pt; color: #6B6862; border-top: 1px solid #E3DED3; padding-top: 6pt; margin-top: 14pt; }
</style></head><body><div class="lockup">Metanoia<i></i><b>Advisory</b></div>
${body}
</body></html>`;
}
export function noteText(blocks) {
  return blocks.map((b) => { switch (b.t) {
    case "title": return b.text; case "meta": case "p": case "small": return b.text; case "h": return `\n${b.text.toUpperCase()}`;
    case "story": return b.items.map((x) => `${x.page}. ${x.text} (${x.mark})`).join("\n") + (b.more ? `\n+ ${b.more}` : "");
    case "obs": return `${b.n}. ${b.headline}\n${b.text}`; case "link": return `${b.text}: ${b.url}`; case "sign": return `\n${b.lines.join("\n")}`; default: return ""; } }).filter(Boolean).join("\n\n").replace(/\n{3,}/g, "\n\n") + "\n";
}
