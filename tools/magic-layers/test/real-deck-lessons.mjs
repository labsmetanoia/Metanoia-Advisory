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
