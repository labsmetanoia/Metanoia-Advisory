// Carousel — drawing a page on a canvas, 1080 × 1350 (LinkedIn's 4:5 portrait), in the house typefaces.
// Text is fitted by stepping the sizes down; a page whose text still does not fit is marked `overflow`.
export const W = 1080, H = 1350;
const C = { paper: "#FAF8F4", ink: "#111111", body: "#2B2A28", muted: "#6B6862", gold: "#EAB200", goldText: "#7A5B00", line: "#E3DED3", dark: "#111111", darkText: "#FAF8F4", darkMuted: "#B9B4AA" };
const SERIF = '"Fraunces", Georgia, serif', SANS = '"Inter", "Segoe UI", Arial, sans-serif';

// Lines of `text` that fit `width` at the context's current font; explicit line breaks are kept.
export function wrap(ctx, text, width) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    if (!para.trim()) { out.push(""); continue; }
    let line = "";
    for (const w of para.trim().split(/\s+/)) {
      // a word wider than the line (a web address) is broken after a slash or hyphen, or else between letters
      const pieces = []; if (ctx.measureText(w).width <= width) pieces.push(w);
      else { let cur = ""; for (const part of w.split(/(?<=[/-])/)) { if (ctx.measureText(cur + part).width <= width) cur += part; else { if (cur) pieces.push(cur); cur = ""; for (const ch of part) { if (ctx.measureText(cur + ch).width > width && cur) { pieces.push(cur); cur = ""; } cur += ch; } } } if (cur) pieces.push(cur); }
      pieces.forEach((word, k) => { const glue = k > 0 ? "" : " ", next = line ? `${line}${glue}${word}` : word;
        if (k > 0) { out.push(line); line = word; } else if (ctx.measureText(next).width <= width || !line) line = next; else { out.push(line); line = word; } });
    }
    out.push(line);
  }
  return out;
}
function text(ctx, lines, x, y, lh) { lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return y + lines.length * lh; }
function spaced(ctx, s, x, y, gap) { let cx = x; for (const ch of s) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + gap; } return cx; }

export function drawPage(ctx, page, i, n, o = {}) {
  const dark = page.type === "end", fg = dark ? C.darkText : C.ink, mx = 96, maxW = W - mx * 2, bottom = 1190;
  ctx.save(); ctx.textBaseline = "alphabetic"; ctx.fillStyle = dark ? C.dark : C.paper; ctx.fillRect(0, 0, W, H);
  // lockup and page number
  ctx.fillStyle = fg; ctx.font = `500 38px ${SERIF}`; ctx.fillText("Metanoia", mx, 118); const lw = ctx.measureText("Metanoia").width;
  ctx.fillStyle = C.gold; ctx.fillRect(mx + lw + 16, 88, 3, 40); ctx.fillStyle = fg; ctx.font = `500 15px ${SANS}`; spaced(ctx, "ADVISORY", mx + lw + 34, 116, 5);
  ctx.fillStyle = dark ? C.darkMuted : C.muted; ctx.font = `500 22px ${SANS}`; ctx.textAlign = "right"; ctx.fillText(`${i + 1} / ${n}`, W - mx, 116); ctx.textAlign = "left";
  // footer
  ctx.fillStyle = dark ? "#3A3833" : C.line; ctx.fillRect(mx, 1236, maxW, 2);
  ctx.fillStyle = dark ? C.darkMuted : C.muted; ctx.font = `500 22px ${SANS}`; ctx.fillText(o.site || "metanoiaadvisors.com", mx, 1284);
  if (i < n - 1) { ctx.textAlign = "right"; ctx.fillStyle = dark ? C.gold : C.goldText; ctx.font = `600 22px ${SANS}`; ctx.fillText(o.swipe || "Swipe →", W - mx, 1284); ctx.textAlign = "left"; }
  // body: try sizes from large to small until it fits
  const sizes = page.type === "cover" ? [[88, 34], [78, 32], [68, 30], [60, 28]] : page.type === "end" ? [[76, 32], [66, 30], [58, 28]] : [[66, 36], [60, 34], [54, 32], [50, 30], [46, 28]];
  let fit = null;
  for (const [hs, bs] of sizes) {
    ctx.font = `500 ${hs}px ${SERIF}`; const hl = wrap(ctx, page.headline, maxW);
    ctx.font = `400 ${bs}px ${SANS}`; const bl = wrap(ctx, page.body, maxW);
    const fig = page.figure && page.type === "content" ? Math.round(hs * 2.3) : 0, kick = page.kicker ? 64 : 0;
    const height = kick + (fig ? fig + 24 : 0) + hl.length * hs * 1.12 + (bl.length ? 44 + bl.length * bs * 1.5 : 0);
    fit = { hs, bs, hl, bl, fig, kick, height }; if (300 + height <= bottom) break;
  }
  page.overflow = 300 + fit.height > bottom;
  let y = page.type === "cover" ? Math.max(330, Math.min(520, bottom - fit.height - 40)) : 300;
  ctx.fillStyle = C.gold; ctx.fillRect(mx, y - 70, 88, 6);
  if (page.kicker) { ctx.fillStyle = dark ? C.gold : C.goldText; ctx.font = `600 22px ${SANS}`; spaced(ctx, page.kicker.toUpperCase(), mx, y, 3); y += fit.kick; }
  if (fit.fig) { ctx.fillStyle = dark ? C.gold : C.goldText; ctx.font = `500 ${fit.fig}px ${SERIF}`; ctx.fillText(page.figure, mx, y + fit.fig * 0.78); y += fit.fig + 24; }
  ctx.fillStyle = fg; ctx.font = `500 ${fit.hs}px ${SERIF}`; y = text(ctx, fit.hl, mx, y + fit.hs * 0.85, fit.hs * 1.12) - fit.hs * 0.85;
  if (fit.bl.length) { ctx.fillStyle = dark ? C.darkText : C.body; ctx.font = `400 ${fit.bs}px ${SANS}`; text(ctx, fit.bl, mx, y + 44 + fit.bs, fit.bs * 1.5); }
  ctx.restore();
  return page.overflow;
}
