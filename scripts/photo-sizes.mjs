// Measures how wide each photo is drawn on phones and tablets (up to 1024 px) and stores it in lib/photo-variants.json, so the srcset the
// build adds (eleventy.config.js, "photo-srcset") never picks a copy smaller than the photo needs.
// A photo cropped to fill a tall box (object-fit: cover) is drawn wider than the screen; such photos get
// a "phoneVw" above 100. Run after `npm run build` and `python3 scripts/photo-variants.py`, then build again.
// Needs Playwright with a Chromium browser.
import http from "node:http";
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const SITE = "_site", MANIFEST = "lib/photo-variants.json";
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".json": "application/json" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = normalize(join(SITE, p));
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const pages = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n === "index.html") pages.push("/" + p.slice(SITE.length + 1, -"index.html".length)); } })(SITE);

const need = {};   // photo -> page -> largest drawn width there, as a share of the viewport (1 = 100vw)
const browser = await chromium.launch({ args: ["--proxy-bypass-list=<-loopback>"] });
for (const dev of [{ width: 360, height: 780 }, { width: 390, height: 844 }, { width: 412, height: 900 }, { width: 767, height: 1024 }, { width: 1024, height: 768 }]) {
  const ctx = await browser.newContext({ viewport: dev, reducedMotion: "reduce" }), pg = await ctx.newPage();
  for (const p of pages.filter((x) => !/^\/(admin|portal)\//.test(x))) {
    await pg.goto(base + p, { waitUntil: "load" });
    await pg.evaluate(async () => { for (const i of document.images) i.loading = "eager"; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); });
    const rows = await pg.evaluate((names) => [...document.images].map((i) => {
      const m = (i.getAttribute("src") || "").match(/^\/assets\/img\/photos\/([^/?#]+)$/); if (!m || !names.includes(m[1])) return null;
      const r = i.getBoundingClientRect(), cs = getComputedStyle(i), ar = i.naturalHeight ? i.naturalWidth / i.naturalHeight : 0;
      const w = cs.objectFit === "cover" && ar ? Math.max(r.width, r.height * ar) : r.width;
      return [m[1], w / innerWidth];
    }).filter(Boolean), Object.keys(manifest));
    for (const [n, share] of rows) (need[n] ||= {})[p] = Math.max(need[n][p] || 0, share);
  }
  await ctx.close();
}
await browser.close(); server.close();

// phoneVw: the largest need on any page (used on pages not measured); pages: the need on each measured page.
const vwOf = (share) => share > 1.02 ? Math.ceil(share * 20) * 5 : 100;   // round up to the next 5%
let wide = 0;
for (const [n, v] of Object.entries(manifest)) {
  delete v.phoneVw; delete v.pages;
  if (!need[n]) continue;
  const per = Object.fromEntries(Object.entries(need[n]).sort().map(([p, s]) => [p, vwOf(s)])), top = Math.max(...Object.values(per));
  if (top > 100) { v.phoneVw = top; v.pages = per; wide++; }
}
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");
console.log(`Measured ${Object.keys(need).length} photos on ${pages.length} pages at phone and tablet widths; ${wide} are drawn wider than the screen`);
