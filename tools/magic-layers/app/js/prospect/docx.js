// The prospect note as a Word file, for editing before it goes out. Plain Office Open XML written with JSZip.
const X = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const r = (t, o = {}) => `<w:r><w:rPr>${o.font ? `<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}" w:cs="${o.font}"/>` : ""}${o.b ? "<w:b/>" : ""}${o.color ? `<w:color w:val="${o.color}"/>` : ""}${o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : ""}${o.caps ? "<w:caps/>" : ""}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
const p = (runs, o = {}) => `<w:p><w:pPr>${o.border ? `<w:pBdr>${o.border}</w:pBdr>` : ""}<w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 100}"/>${o.ind ? `<w:ind ${o.ind}/>` : ""}${o.keep ? "<w:keepNext/>" : ""}</w:pPr>${runs}</w:p>`;
const GREY = "6B6862";
export function noteDocx(blocks, JSZip, lang = "en") {
  const body = blocks.map((b) => { switch (b.t) {
    case "title": return p(r(b.text, { font: "Georgia", b: true, sz: 36 }), { before: 200, after: 60 });
    case "meta": return p(r(b.text, { color: GREY, sz: 17 }), { border: '<w:bottom w:val="single" w:sz="12" w:space="4" w:color="EAB200"/>', after: 200 });
    case "p": return p(r(b.text));
    case "h": return p(r(b.text, { font: "Georgia", b: true, sz: 24 }), { before: 240, after: 80, keep: true });
    case "story": return b.items.map((x) => p(r(`${x.page}\t`, { color: GREY }) + r(x.text) + r(`  (${x.mark})`, { color: x.action ? "2E6B3A" : GREY, sz: 16 }), { after: 40, ind: 'w:left="400" w:hanging="400"' })).join("") + (b.more ? p(r(`+ ${b.more}`, { color: GREY })) : "");
    case "obs": return p(r(`${b.n}. ${b.headline}`, { b: true }), { before: 80, after: 20, keep: true, border: '<w:left w:val="single" w:sz="18" w:space="8" w:color="EAB200"/>' }) + p(r(b.text), { border: '<w:left w:val="single" w:sz="18" w:space="8" w:color="EAB200"/>', after: 120 });
    case "link": return p(r(`${b.text}: ${b.url}`));
    case "sign": return p(b.lines.map((l, i) => (i ? "<w:r><w:br/></w:r>" : "") + r(l)).join(""), { before: 240 });
    case "small": return p(r(b.text, { color: GREY, sz: 15 }), { before: 240, border: '<w:top w:val="single" w:sz="4" w:space="4" w:color="E3DED3"/>' });
    default: return ""; } }).join("");
  const head = p(r("Metanoia", { font: "Georgia", b: true, sz: 32 }) + r("  |  ", { color: "C09200", sz: 28 }) + r("Advisory", { caps: true, b: true, sz: 14 }), { after: 120 });
  const z = new JSZip(), ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  z.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  z.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file("word/_rels/document.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file("word/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="${lang === "id" ? "id-ID" : "en-GB"}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`);
  z.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${ns}><w:body>${head}${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1020" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return z;
}
