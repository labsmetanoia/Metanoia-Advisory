// Usage: node shot.mjs <outdir> <t1> <t2> ...   (still frames at the given seconds, for checking)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
const [out, ...ts] = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errs = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
await p.goto(pathToFileURL(path.join(here, "film.html")).href);
await p.evaluate(() => window.ready);
for (const t of ts) { await p.evaluate((t) => window.seek(t), parseFloat(t)); await p.screenshot({ path: path.join(out, `t${String(t).padStart(5, "0")}.jpg`), type: "jpeg", quality: 88 }); }
if (errs.length) console.log("ERRORS:\n" + errs.join("\n"));
await b.close();
