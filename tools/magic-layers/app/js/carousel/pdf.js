// A small PDF writer: one JPEG picture per page, filling the page. Enough for a LinkedIn document post, which shows
// each page as a picture anyway. pages: [{ jpeg: Uint8Array, width, height }] (pixels); size: page size in points.
const enc = new TextEncoder();
// PDF text strings as UTF-16BE hex, so titles in any language survive
const pdfString = (s) => `<FEFF${[...String(s)].map((ch) => { const c = ch.codePointAt(0); if (c < 0x10000) return c.toString(16).padStart(4, "0"); const v = c - 0x10000; return ((0xd800 + (v >> 10)).toString(16) + (0xdc00 + (v & 0x3ff)).toString(16)); }).join("").toUpperCase()}>`;
export function jpegPdf(pages, { width = 540, height = 675, title = "", author = "" } = {}) {
  const parts = [], offsets = []; let size = 0;
  const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (id, body, stream) => { offsets[id] = size; push(`${id} 0 obj\n${body}\n`); if (stream) { push("stream\n"); push(stream); push("\nendstream\n"); } push("endobj\n"); };
  push("%PDF-1.4\n"); push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  const n = pages.length, pageId = (i) => 4 + i * 3;
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(" ")}] /Count ${n} >>`);
  obj(3, `<< /Title ${pdfString(title)} /Author ${pdfString(author)} /Producer (Metanoia Advisory tools) >>`);
  pages.forEach((p, i) => { const id = pageId(i), content = `q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`;
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    obj(id + 1, `<< /Length ${content.length} >>`, enc.encode(content));
    obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`, p.jpeg); });
  const count = 4 + n * 3, xref = size;
  push(`xref\n0 ${count}\n0000000000 65535 f \n${Array.from({ length: count - 1 }, (_, k) => `${String(offsets[k + 1]).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(size); let at = 0; for (const b of parts) { out.set(b, at); at += b.length; } return out;
}
