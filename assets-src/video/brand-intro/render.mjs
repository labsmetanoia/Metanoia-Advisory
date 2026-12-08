// Renders film.html to numbered pictures, then (with ffmpeg) to an MP4.
// Usage: [SAMPLES=4] [SHUTTER=0.5] node render.mjs <frames-dir> [fps=30] [workers=4] [from-second] [to-second]
// Every picture is a pure function of its time, so they can be made in any order and by several browser pages at once.
// SAMPLES above 1 gives motion blur: each frame is photographed several times while the "shutter" is open
// (SHUTTER 0.5 = half the frame, the film standard) and ffmpeg averages the pictures of each frame into one.
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [dir, fpsArg = "30", workersArg = "4", fromArg, toArg] = process.argv.slice(2);
if (!dir) { console.error("usage: node render.mjs <frames-dir> [fps] [workers] [from] [to]"); process.exit(1); }
const fps = parseInt(fpsArg, 10), workers = parseInt(workersArg, 10);
const samples = parseInt(process.env.SAMPLES || "1", 10), shutter = parseFloat(process.env.SHUTTER || "0.5");
const here = path.dirname(fileURLToPath(import.meta.url));
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const started = Date.now();
let total = 0, done = 0;
await Promise.all(Array.from({ length: workers }, async (_, k) => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("page error: " + e); process.exitCode = 1; });
  await page.goto(pathToFileURL(path.join(here, "film.html")).href);
  await page.evaluate(() => window.ready);
  const duration = await page.evaluate(() => window.DURATION);
  const first = Math.round((fromArg ? parseFloat(fromArg) : 0) * fps), last = Math.round((toArg ? parseFloat(toArg) : duration) * fps);
  total = (last - first) * samples;
  for (let i = first + k; i < last; i += workers) {
    for (let sm = 0; sm < samples; sm++) {
      await page.evaluate((t) => window.seek(t), (i + (sm * shutter) / samples) / fps);
      await page.screenshot({ path: path.join(dir, `f${String((i - first) * samples + sm).padStart(6, "0")}.png`), type: "png" });
      if (++done % 600 === 0) console.log(`${done}/${total} pictures, ${((Date.now() - started) / 1000).toFixed(0)} s`);
    }
  }
}));
await browser.close();
console.log(`done: ${total} pictures in ${((Date.now() - started) / 1000).toFixed(0)} s`);
