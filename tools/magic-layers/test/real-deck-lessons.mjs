// Lessons from the first real decks (four listed-company results presentations, read as PDFs): each case below was a
// false alarm on a real deck. The deck is built as the PDF reader builds one: no title placeholders, titles inferred.
export function lessonsDeck(finishDeck) {
  let n = 0; const W = 960, H = 540;
  const text = (t, size, y, x = 60) => ({ id: `s${++n}`, name: "", kind: "text", role: "other", placeholder: false, x, y, w: 800, h: size * 1.3, hasBox: true, paras: [{ text: t, level: 0, bullet: false, runs: [{ text: t, size, font: null, bold: false, italic: false, color: null }] }] });
  const foot = () => text("Analyst Meeting FY25 · PT Contoh Tbk", 10, 516);
  const agenda = "Economic Highlights Banking Industry Updates FY25 Performance Overview Share Data and Awards";
  const slides = [
    [text("FY25 Results", 40, 200), foot()],
    [text("Agenda", 34, 14), text(agenda, 28, 110), foot()],
    // a section divider: the section name mid-page and the agenda in small type
    [text("Economic Highlights", 34, 211), text("Banking Industry Updates", 8, 509), text("FY25 Performance Overview", 8, 509), text("Share Data and Awards", 8, 514), foot()],
    // a big figure callout above the real title
    [text("~63%", 36, 40), text("Transformation of branches to raise productivity per staff", 28, 100), text("Share of transactions now done in digital channels, up from 41% three years ago.", 16, 300), foot()],
    // continuation pages
    [text("Banking industry (1/2)", 28, 20), text("Loans in the industry grew 9.1% and deposits grew 6.4% in the year.", 16, 200), text("Source: OJK banking statistics.", 10, 480), foot()],
    [text("Banking industry (2/2)", 28, 20), text("Liquidity stayed ample as the loan to deposit ratio held at 86%.", 16, 200), text("Source: OJK banking statistics.", 10, 480), foot()],
    // segment pages with the same generic metric, and two series on one page
    [text("Corporate loans recorded solid YoY growth", 28, 20), text("81% Utilization Rate", 16, 200), text("Facilities grew +8% YoY or +2x in 5 yr; disbursements grew +21% YoY or +3.6x in 5 yr", 16, 260), foot()],
    [text("SME loans: 5.7% YoY growth", 28, 20), text("64% Utilization Rate", 16, 200), foot()],
    [text("Loan growth driven by business segment", 28, 20), text(Array.from({ length: 60 }, (_, i) => `${1000 + i * 7}`).join(" ") + " Loans by segment in Rp tn for each quarter of the year.", 12, 200), foot()],
    // a summary that disagrees with a detail page: still a mismatch
    [text("Key messages", 28, 20), text("Net profit reached Rp 57.5 tn in FY25.", 16, 200), foot()],
    [text("Net profit grew as interest income rose", 28, 20), text("Net profit reached Rp 58.1 tn in FY25.", 16, 200), foot()],
  ].map((shapes, i) => ({ index: i + 1, hidden: false, background: "#FFFFFF", layoutName: "", shapes }));
  return finishDeck({ name: "lessons.pdf", kind: "pdf", width: W, height: H, theme: { major: null, minor: null, colors: {} }, slides });
}

// Lessons from a second set of real decks (eight results and public-expose presentations of one listed company, read as PDFs).
// Seven of the eight hold two language versions in one file: the Indonesian pages, then the same pages in English.
export function twoLanguageDeck(finishDeck) {
  let n = 0; const W = 960, H = 540;
  const text = (t, size, y, x = 60) => ({ id: `t${++n}`, name: "", kind: "text", role: "other", placeholder: false, x, y, w: 800, h: size * 1.3, hasBox: true, paras: [{ text: t, level: 0, bullet: false, runs: [{ text: t, size, font: null, bold: false, italic: false, color: null }] }] });
  const office = "PT Contoh (Persero) Tbk Head Office Jl. Jenderal Sudirman No. 51 Pangkalpinang 33121 Representative Office Jl. Medan Merdeka Timur No. 15 Jakarta 10110 e-mail: investor@contoh.co.id";
  const slides = [
    [text("Kinerja Perseroan 9M 2026", 40, 200)],
    [text("Disclaimer", 20, 40), text("Pemaparan ini memuat pernyataan berwawasan ke depan yang dapat berbeda dengan hasil yang sebenarnya, dan tidak untuk dijadikan dasar keputusan dari pihak mana pun pada waktu ini.", 14, 120)],
    [text("Environmental", 28, 20), text("Emisi dari kegiatan operasi adalah 67.440 ton CO2 pada 9M 2026 dan akan turun dengan program efisiensi yang dijalankan untuk tambang di darat dan di laut.", 16, 200)],
    [text("Laba Bersih dan Dividen Perseroan", 28, 20), text("Laba yang dibagikan dari tahun buku ini adalah untuk pemegang saham dan akan dibayarkan pada kuartal ke dua dengan kurs yang berlaku di hari itu.", 16, 200)],
    [text("Strategi Peningkatan Operasi dan Produksi", 28, 20), text("Kapal yang baru akan dipakai untuk tambang di laut dan dari darat, dengan izin yang ada pada wilayah ini.", 16, 200)],
    [text("Dewan Komisaris", 28, 20), text("Dewan yang diangkat dari rapat umum pada tahun ini adalah lima orang dan akan menjabat untuk lima tahun ke depan dengan tugas yang sama.", 16, 200)],
    [text("Terima Kasih", 40, 120), text(office, 12, 300)],
    [text("Company Performance 9M 2026", 40, 200)],
    [text("Disclaimer", 20, 40), text("This presentation contains forward-looking statements. The actual results of the Company may differ from those in the statements, and that is for the reader to weigh in any decision.", 14, 120)],
    [text("Environmental", 28, 20), text("Emissions from the operations of the Company is 67.440 tons CO2 in 9M 2026 and is to fall with the efficiency programme for the mines in the sea and on land.", 16, 200)],
    [text("Net Profit and Dividend", 28, 20), text("The profit that is paid from the year is for the shareholders of the Company and is to be paid in the second quarter by the rate of that day.", 16, 200)],
    [text("Strategies to Improve Operations and Production", 28, 20), text("The new vessels is for the mines in the sea and for the land, with the permits that the Company holds in the area of the operations.", 16, 200)],
    // a page copied across from the Indonesian half and not translated
    [text("Dewan Komisaris", 28, 20), text("Dewan yang diangkat dari rapat umum pada tahun ini adalah lima orang dan akan menjabat untuk lima tahun ke depan dengan tugas yang sama.", 16, 200)],
    [text("Thank You", 40, 120), text(office, 12, 300)],
  ].map((shapes, i) => ({ index: i + 1, hidden: false, background: "#FFFFFF", layoutName: "", shapes }));
  return finishDeck({ name: "two-languages.pdf", kind: "pdf", width: W, height: H, theme: { major: null, minor: null, colors: {} }, slides });
}
// The agenda shown again before every section, with nothing else on the page. The PDF reader takes the agenda text as the title.
export function repeatedAgendaDeck(finishDeck) {
  let n = 0; const W = 960, H = 540;
  const text = (t, size, y, x = 60) => ({ id: `a${++n}`, name: "", kind: "text", role: "other", placeholder: false, x, y, w: 800, h: size * 1.3, hasBox: true, paras: [{ text: t, level: 0, bullet: false, runs: [{ text: t, size, font: null, bold: false, italic: false, color: null }] }] });
  const agenda = () => [text("1 Company Overview 2 Operational and Financial Performance 3 Commitment to ESG", 24, 200), text("www.contoh.co.id", 10, 516)];
  const page = (title, body) => [text(title, 28, 20), text(body, 16, 200), text("www.contoh.co.id", 10, 516)];
  const slides = [
    [text("Corporate Performance 9M 2026", 40, 200)], agenda(),
    page("Tin output rose 12% as two new vessels started work", "Output from the sea rose in the nine months and the land mines held the level of the year before."),
    page("Sales volume fell 4% on weaker demand from solder makers", "Demand from the makers of solder was weaker in the third quarter of the year."), agenda(),
    page("Net profit doubled as the tin price recovered", "The price of tin recovered from the low of the year before and costs were held."),
    page("Net debt fell by a third in nine months", "Cash from operations was used to repay the loans that fell due in the period."), agenda(),
    page("Emissions per tonne fell 6% with the new smelter", "The new smelter uses less fuel for each tonne of metal than the furnaces it replaces."),
  ].map((shapes, i) => ({ index: i + 1, hidden: false, background: "#FFFFFF", layoutName: "", shapes }));
  return finishDeck({ name: "agenda.pdf", kind: "pdf", width: W, height: H, theme: { major: null, minor: null, colors: {} }, slides });
}
// A bank's appendix: the same breakdown shown once per loan book, under a shared heading ("Loan detail: …"). The shares differ
// from page to page because the books differ. Two pages about the same book that disagree are still a mismatch.
// Also a contents page and a contact page whose heading sits mid-page, so the PDF reader finds no title.
export function loanBookDeck(finishDeck) {
  let n = 0; const W = 960, H = 540;
  const text = (t, size, y, x = 60) => ({ id: `b${++n}`, name: "", kind: "text", role: "other", placeholder: false, x, y, w: 800, h: size * 1.3, hasBox: true, paras: [{ text: t, level: 0, bullet: false, runs: [{ text: t, size, font: null, bold: false, italic: false, color: null }] }] });
  const book = (name, a, b, c) => [text(`2Q26 Loan detail: ${name}`, 28, 20), text(`${a}% were Rupiah loan`, 16, 160), text(`${b}% were loan for Consumption purpose`, 16, 200), text(`${c}% came from Micro & Payroll segment`, 16, 240), text("The rest of the book is spread across the other segments of the bank.", 14, 300)];
  const untitled = (t) => [{ ...text(t, 14, 250, 80), w: 300 }, { ...text(t.split(" ").slice(0, 3).join(" "), 14, 230, 80), w: 300 }].slice(0, 1);
  const slides = [
    [text("Analyst Presentation 2Q 2026", 40, 200)],
    untitled("Table of Content 01 Management Highlights 05 02 Financial and Operational Performance 20 03 Loan detail by book 30 04 Appendix 40"),
    [text("Loans grew 11% as corporate demand held through the quarter", 28, 20), text("Corporate and commercial lending led the growth of the quarter while consumer lending was steady.", 16, 200)],
    book("downgrades to NPL", "97.9", "57.4", "40.0"), book("downgrades to category 2", "98.8", "40.0", "43.6"), book("corporate loan", "81.4", "17.6", "33.4"), book("SME loan", "99.9", "55.2", "51.8"),
    book("corporate loan", "81.4", "19.2", "33.4"),
    untitled("Contact Information Investor Relations Tel 021 5550 0100 Corporate Secretary Tel 021 5550 0101 PT Contoh Tbk Menara Contoh Jakarta"),
    // a section opener: a larger heading, a short paragraph and a photograph
    [text("3. Loan detail by book", 44, 180), text("The pages that follow show each loan book in turn: its currency, its purpose and the segments it came from, at the end of the quarter.", 16, 260), { id: `b${++n}`, name: "Picture", kind: "picture", role: "other", placeholder: false, x: 560, y: 60, w: 360, h: 420, hasBox: true, paras: [] }],
    // a title shrunk to fit
    [text("Deposits grew 9% and the share of current and savings accounts rose again in the quarter", 21, 20), text("Current and savings accounts made up a larger share of deposits than a year earlier while time deposits were flat.", 16, 200)],
  ].map((shapes, i) => ({ index: i + 1, hidden: false, background: "#FFFFFF", layoutName: "", shapes }));
  return finishDeck({ name: "loan-books.pdf", kind: "pdf", width: W, height: H, theme: { major: null, minor: null, colors: {} }, slides });
}
