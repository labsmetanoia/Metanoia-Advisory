// Deck Auditor — reads a PDF into the same deck model as a PowerPoint file. A PDF keeps the wording, positions and
// type sizes but not placeholders, tables or chart data, so titles are inferred and the table checks do not apply.
import { finishDeck } from "./pptx.js";

let pdfjs = null;
async function lib() { if (!pdfjs) { pdfjs = await import("/vendor/pdfjs/pdf.min.mjs"); pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs"; } return pdfjs; }

export async function readPdf(file, onProgress = () => {}, { render = true } = {}) {   // render: false reads the text only (the website's quick check shows no page pictures)
  const L = await lib();
  const doc = await L.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, wasmUrl: "/vendor/pdfjs/wasm/", cMapUrl: "/vendor/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/vendor/pdfjs/standard_fonts/", iccUrl: "/vendor/pdfjs/iccs/" }).promise;
  const slides = []; let W = 0, H = 0;
  for (let n = 1; n <= doc.numPages; n++) {
    onProgress(`Reading page ${n} of ${doc.numPages}`, n / doc.numPages);
    const page = await doc.getPage(n), vp = page.getViewport({ scale: 1 }); if (n === 1) { W = vp.width; H = vp.height; }
    // picture of the page for the preview
    let canvas = null;
    if (render) { const k = Math.min(3, 1500 / Math.max(vp.width, vp.height)), rv = page.getViewport({ scale: k }); canvas = document.createElement("canvas"); canvas.width = Math.round(rv.width); canvas.height = Math.round(rv.height);
      const ctx = canvas.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); await page.render({ canvasContext: ctx, viewport: rv }).promise; }
    // text → lines → blocks
    const tc = await page.getTextContent(), lines = [], under = await coveredBy(L, page, vp).catch(() => () => false), hidden = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue; const t = L.Util.transform(vp.transform, it.transform);
      if (under(it)) { hidden.push(it.str.replace(/\s+/g, " ").trim()); continue; }   // text an opaque picture was drawn over: not on the page, still in the file if (Math.abs(t[1]) > 0.01 || Math.abs(t[2]) > 0.01) continue;
      const size = Math.hypot(t[2], t[3]); if (size < 2) continue;
      let text = it.str.replace(/\s+/g, " ").trim(); const toks = text.split(" "); if (toks.length >= 3 && text.replace(/ /g, "").length / toks.length <= 1.8) text = collapseSpaced(text);   // letter-spaced text arrives glyph by glyph
      const item = { text, x: t[4], y: t[5] - size * 0.86, w: it.width, h: size * 1.15, size: Math.round(size * 10) / 10, font: it.fontName };
      const prev = lines.find((q) => Math.abs(q.y - item.y) < size * 0.3 && Math.abs(q.size - item.size) < 0.6 && item.x - (q.x + q.w) < size * 1.2 && item.x - (q.x + q.w) > -size * 0.4);
      if (prev) { prev.text += (item.x - (prev.x + prev.w) > size * 0.14 ? " " : "") + item.text; prev.w = item.x + item.w - prev.x; } else lines.push(item);
    }
    lines.sort((a, b) => a.y - b.y || a.x - b.x);
    const blocks = [];
    for (const l of lines) {
      const b = blocks.find((q) => { const last = q.lines[q.lines.length - 1]; return Math.abs(last.size - l.size) < 0.6 && last.font === l.font && Math.abs(q.x - l.x) < l.size * 0.6 && l.y - last.y > l.size * 0.6 && l.y - last.y < l.size * 2.1; });
      if (b) { b.lines.push(l); b.w = Math.max(b.w, l.x + l.w - b.x); b.h = l.y + l.h - b.y; } else blocks.push({ x: l.x, y: l.y, w: l.w, h: l.h, lines: [l] });
    }
    const shapes = blocks.map((b, i) => ({ id: `s${n}-${i + 1}`, name: "", kind: "text", role: "other", placeholder: false, x: b.x, y: b.y, w: b.w, h: b.h, hasBox: true,
      paras: [{ text: b.lines.map((l) => l.text).join(" "), level: 0, bullet: false, runs: [{ text: b.lines.map((l) => l.text).join(" "), size: b.lines[0].size, font: null, bold: false, italic: false, color: null }] }] }));
    slides.push({ index: n, hidden: false, background: "#FFFFFF", layoutName: "", shapes, canvas, pageW: vp.width, pageH: vp.height, hiddenText: hidden.join(" ") });
    page.cleanup();
  }
  return finishDeck({ name: file.name, kind: "pdf", width: W, height: H, theme: { major: null, minor: null, colors: {} }, slides });
}
// Text that cannot be seen: drawn first, then covered by a picture that is opaque at that spot (an earlier version of the slide left under a photo).
// The page's drawing order gives where each run of text starts and where each picture lands; the picture's own transparency decides whether the text
// shows through, so a title under the clear part of an overlay stays visible. Anything this cannot work out is treated as visible.
async function coveredBy(L, page, vp) {
  const ol = await page.getOperatorList(), O = L.OPS, mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  let ctm = [1, 0, 0, 1, 0, 0], tm = null, lead = 0; const stack = [], imgs = [], texts = [], area = vp.width * vp.height, I = [1, 0, 0, 1, 0, 0];
  const mark = (i) => { const p = mul(ctm, tm || I); texts.push({ i, x: p[4], y: p[5] }); };
  ol.fnArray.forEach((f, i) => { const a = ol.argsArray[i];
    if (f === O.save) stack.push(ctm); else if (f === O.restore) ctm = stack.pop() || ctm; else if (f === O.transform) ctm = mul(ctm, a);
    else if (f === O.paintFormXObjectBegin) { stack.push(ctm); if (a && a[0]) ctm = mul(ctm, Array.from(a[0])); } else if (f === O.paintFormXObjectEnd) ctm = stack.pop() || ctm;
    else if (f === O.beginText) tm = I; else if (f === O.setLeading) lead = a[0];
    else if (f === O.setTextMatrix) { tm = Array.from(a[0] && a[0].length ? a[0] : a); mark(i); }
    else if (f === O.moveText || f === O.setLeadingMoveText) { if (f === O.setLeadingMoveText) lead = -a[1]; tm = mul(tm || I, [1, 0, 0, 1, a[0], a[1]]); mark(i); }
    else if (f === O.nextLine) { tm = mul(tm || I, [1, 0, 0, 1, 0, -lead]); mark(i); }
    else if (f === O.paintImageXObject && a && typeof a[0] === "string") { const xs = [ctm[4], ctm[0] + ctm[4], ctm[2] + ctm[4], ctm[0] + ctm[2] + ctm[4]], ys = [ctm[5], ctm[1] + ctm[5], ctm[3] + ctm[5], ctm[1] + ctm[3] + ctm[5]];
      const m = { i, id: a[0], ctm, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; if ((m.x1 - m.x0) * (m.y1 - m.y0) > area * 0.05 && Math.abs(ctm[1]) < 0.01 && Math.abs(ctm[2]) < 0.01) imgs.push(m); } });
  if (!imgs.length || !texts.length || imgs[imgs.length - 1].i < texts[0].i) return () => false;
  // the picture's transparency, read once at a small size; a picture with no transparency at all is opaque everywhere
  const alphaOf = (m) => { if (m.alpha !== undefined) return m.alpha; m.alpha = null;
    try { const store = m.id.startsWith("g_") ? page.commonObjs : page.objs, o = store.has(m.id) ? store.get(m.id) : null; if (!o) return null;
      const w = Math.max(1, Math.min(240, o.width)), h = Math.max(1, Math.round(w * o.height / o.width)), src = o.bitmap || (o.data && o.kind === 3 ? new ImageData(new Uint8ClampedArray(o.data.buffer, o.data.byteOffset, o.width * o.height * 4), o.width, o.height) : null);
      if (!src) { m.alpha = o.data ? { opaque: true } : null; return m.alpha; }
      const c = new OffscreenCanvas(w, h), g = c.getContext("2d", { willReadFrequently: true });
      if (o.bitmap) g.drawImage(o.bitmap, 0, 0, w, h); else { const full = new OffscreenCanvas(o.width, o.height); full.getContext("2d").putImageData(src, 0, 0); g.drawImage(full, 0, 0, w, h); }
      m.alpha = { w, h, px: g.getImageData(0, 0, w, h).data };
    } catch (e) { m.alpha = null; } return m.alpha; };
  const opaqueAt = (m, x, y) => { const al = alphaOf(m); if (!al) return false; if (al.opaque) return true;
    const u = (x - m.ctm[4]) / m.ctm[0], v = (y - m.ctm[5]) / m.ctm[3], px = Math.min(al.w - 1, Math.max(0, Math.floor(u * al.w))), py = Math.min(al.h - 1, Math.max(0, Math.floor((1 - v) * al.h))); return al.px[(py * al.w + px) * 4 + 3] > 245; };
  return (it) => { const x = it.transform[4], y = it.transform[5], size = Math.hypot(it.transform[2], it.transform[3]), t = texts.find((q) => Math.abs(q.x - x) < 0.6 && Math.abs(q.y - y) < 0.6); if (!t) return false;
    const pts = [[x + 1, y + size * 0.3], [x + it.width / 2, y + size * 0.3], [x + it.width - 1, y + size * 0.3]];
    return imgs.some((m) => m.i > t.i && pts.every(([px, py]) => px >= m.x0 && px <= m.x1 && py >= m.y0 && py <= m.y1 && opaqueAt(m, px, py))); };
}
// "S E R V I C E S · 1 / 2" → "SERVICES · 1/2": single glyphs are joined; a gap survives only next to a multi-letter piece or a separator
function collapseSpaced(text) { const t = text.split(" "); let out = ""; for (let i = 0; i < t.length; i++) { const a = t[i - 1], b = t[i]; const sep = (x) => /^[·•|–—-]$/.test(x); out += i && (sep(a) || sep(b)) ? ` ${b}` : b; } return out; }
