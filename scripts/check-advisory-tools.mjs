// Checks the advisory decision tools: the arithmetic in src/assets/advisory-tools/calc.js against hand-worked cases,
// the content files for both languages (Advisory and Market Entry), and the built pages for the tool block and its links.
// Run after a build: node scripts/check-advisory-tools.mjs
import { readFileSync, existsSync } from "node:fs";
import { cashFlows, npv, irr, payback, viability, diagnose, planGap, CONFIDENCE } from "../src/assets/advisory-tools/calc.js";

let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.error("  FAIL " + msg); } };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);

/* ---- arithmetic ---- */
// 100 out, then 60 a year for two years, at 10%: 60/1.1 + 60/1.21 - 100 = 4.132
const two = cashFlows({ investment: 100, revenue: 60, growth: 0, margin: 100, life: 2, build: 0 });
ok(two.length === 3 && two[0] === -100 && two[1] === 60 && two[2] === 60, "cash flows, no build years");
near(npv(two, 10), 4.132, 0.001, "net present value");
near(irr(two), 13.066, 0.001, "internal rate of return");          // 100 = 60/(1+r) + 60/(1+r)^2
near(payback(two), 1 + 40 / 60, 1e-9, "payback, interpolated");
ok(irr([-100, -10]) === null && payback([-100, 10, 10]) === null, "no return and no payback when the cash never comes back");
// growth and a build year: first operating cash lands in year 2
const built = cashFlows({ investment: 100, revenue: 50, growth: 10, margin: 40, life: 3, build: 1 });
ok(built.length === 5 && built[1] === 0, "build year carries no operating cash");
near(built[2], 20, 1e-9, "first operating year"); near(built[4], 24.2, 1e-9, "third operating year grows twice");
// the break-evens really do bring the value to zero
const base = { investment: 100, revenue: 60, growth: 5, margin: 30, life: 10, build: 1, rate: 12 };
const v = viability(base);
ok(v.npv > 0 && v.irr > 12, "illustrative case clears its hurdle rate");
near(npv(cashFlows({ ...base, revenue: 60 * (1 - v.cashShortfall / 100) }), 12), 0, 1e-6, "cash shortfall break-even");
near(npv(cashFlows({ ...base, investment: 100 * (1 + v.overrun / 100) }), 12), 0, 1e-6, "investment overrun break-even");
near(npv(cashFlows(base), v.irr), 0, 1e-5, "value is zero at the internal rate of return");
ok(v.delay === 0 && npv(cashFlows({ ...base, build: 2 }), 12) <= 0, "delay survived matches a direct test");
ok(v.sens.length === 5 && v.sens.every((s, i) => i === 0 || v.sens[i - 1].down <= s.down), "sensitivities sorted worst first");
near(v.cumulative[v.cumulative.length - 1], v.npv, 1e-9, "cumulative value ends at the net present value");
ok(viability({ ...base, rate: 40 }).npv < 0 && viability({ ...base, rate: 40 }).delay === null, "a failing case reports no delay tolerance");

// diagnostics
const qs = [{ id: "a", area: "x" }, { id: "b", area: "x" }, { id: "c", area: "y" }, { id: "d", area: "y" }];
const part = diagnose(qs, { a: 2, b: 1 });
ok(!part.complete && part.band === null && part.answered === 2 && part.weakest === null, "incomplete answers give no band");
const full = diagnose(qs, { a: 2, b: 2, c: 1, d: 0 });
ok(full.complete && full.pct === 63 && full.band === "gaps", "score and band");
ok(full.weakest.key === "y" && full.areas.find((a) => a.key === "x").pct === 100 && full.areas.find((a) => a.key === "y").pct === 25, "area scores and weakest area");
ok(full.open.map((o) => o.id).join() === "d,c", "open items, worst first");
ok(diagnose(qs, { a: 2, b: 2, c: 2, d: 2 }).band === "strong" && diagnose(qs, { a: 0, b: 0, c: 1, d: 0 }).band === "early", "top and bottom bands");

// plan and target: 500 to 800 in 3 years, 5% organic, initiatives 120 medium, 80 low, 40 high
const p = planGap({ current: 500, target: 800, years: 3, organic: 5, initiatives: [{ value: 120, confidence: "medium" }, { value: 80, confidence: "low" }, { value: 40, confidence: "high" }, { value: "", confidence: "medium" }] });
near(p.requiredCagr, (Math.pow(1.6, 1 / 3) - 1) * 100, 1e-9, "growth needed a year");
near(p.base, 578.8125, 1e-9, "existing business in the target year");
ok(p.items.length === 3 && p.nominal === 240, "empty initiative rows are ignored");
near(p.weighted, 120 * 0.5 + 80 * 0.2 + 40 * 0.8, 1e-9, "weighted initiatives");
near(p.gapWeighted, 800 - 578.8125 - 108, 1e-9, "gap after weighting"); ok(p.gapNominal < 0, "plan reaches the target on paper");
near(p.coverNominal, ((578.8125 + 240 - 500) / 300) * 100, 1e-9, "growth covered on paper");
near(p.largestShare, 50, 1e-9, "share of the largest initiative");
ok(CONFIDENCE.high === 0.8 && CONFIDENCE.medium === 0.5 && CONFIDENCE.low === 0.2, "confidence weights match the text shown to the visitor");

/* ---- content: every string in both languages, each tool tied to services that exist ---- */
const sets = [
  { name: "advisoryTools", flag: "advisoryTools", count: 4, pages: [["en", "_site/en/advisory/index.html"], ["id", "_site/id/strategi-investasi/index.html"]] },
  { name: "marketEntryTools", flag: "marketEntryTools", count: 1, pages: [["en", "_site/en/indonesia-market-entry/index.html"], ["id", "_site/id/masuk-pasar-indonesia/index.html"]] },
];
const site = JSON.parse(readFileSync("site.config.json", "utf8"));
const shared = JSON.parse(readFileSync("content/pages/advisoryTools.json", "utf8"));
for (const set of sets) {
  const content = JSON.parse(readFileSync(`content/pages/${set.name}.json`, "utf8"));
  const missing = [];
  (function walk(node, path) {
    if (Array.isArray(node)) return node.forEach((n, i) => walk(n, `${path}[${i}]`));
    if (!node || typeof node !== "object") return;
    if ("en" in node) { if (typeof node.en !== "string" || typeof node.id !== "string" || (!!node.en !== !!node.id)) missing.push(path); return; }
    Object.entries(node).forEach(([k, n]) => walk(n, path ? `${path}.${k}` : k));
  })(content, "");
  ok(missing.length === 0, `${set.name}: strings missing a language: ` + missing.join(", "));
  ok(content.tools.length === set.count, `${set.name}: ${set.count} tool(s)`);
  content.tools.forEach((t) => {
    ok(existsSync(`content/services/${t.service}.json`), `${t.key}: service ${t.service} exists`);
    ok(t.caveat && t.cta && t.strings && t.strings.summary, `${t.key}: caveat, call to action and summary present`);
    if (t.kind === "quiz") {
      ok(t.questions.every((q) => t.areas[q.area] && q.text && q.ask), `${t.key}: every question has an area and a follow-up`);
      ok(new Set(t.questions.map((q) => q.id)).size === t.questions.length, `${t.key}: question ids are unique`);
      ok(["strong", "gaps", "early"].every((b) => t.strings.bands[b]), `${t.key}: a reading for every band`);
      if (t.select && t.strings.notes) ok(Object.keys(t.strings.notes).every((k) => t.select.options[k]), `${t.key}: every note belongs to an option`);
    }
    if (t.areaServices) ok(Object.keys(t.areas).every((a) => t.areaServices[a] && existsSync(`content/services/${t.areaServices[a]}.json`)), `${t.key}: every area belongs to a service that exists`);
  });
  // the firm gives no investment, legal or tax advice and no valuation: the tools must say so and must not promise either
  const text = JSON.stringify(content).toLowerCase();
  ok(content.tools.every((t) => /not .*advice|bukan .*nasihat/i.test(t.caveat.en + t.caveat.id)), `${set.name}: every tool says it is not advice`);
  ["guarantee", "benchmark against", "industry average", "you should invest", "fair value", "minimum capital"].forEach((w) => ok(!text.includes(w), `${set.name}: content avoids "${w}"`));

  /* ---- built pages ---- */
  if (!existsSync("_site") || site.tools[set.flag] !== "live") continue;
  for (const [lang, file] of set.pages) {
    ok(existsSync(file), `${set.name} ${lang}: page built`); if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    const section = html.slice(html.indexOf('aria-labelledby="services-title"'));
    ok(section.indexOf("svc4-grid") < section.indexOf("data-at ") && section.indexOf("data-at ") < section.indexOf("</section>"), `${set.name} ${lang}: tools sit inside the four-services section, after the cards`);
    content.tools.forEach((t) => {
      const cards = t.areaServices ? Object.keys(t.areaServices).length : 1;
      ok(html.includes(`id="tool-${t.key}"`) && (html.match(new RegExp(`href="#tool-${t.key}"`, "g")) || []).length === cards, `${set.name} ${lang}: ${t.key} panel and ${cards} service-card link(s)`);
      ok(html.includes(`?topic=${t.service}#book`), `${set.name} ${lang}: ${t.key} links to the contact page with its service`);
      ok(html.includes(t.title[lang]), `${set.name} ${lang}: ${t.key} title in the page language`);
    });
    const tabs = (html.match(/role="tab"/g) || []).length;
    ok(set.count === 1 ? tabs === 0 : tabs === set.count && (html.match(/role="tabpanel"/g) || []).length === set.count, `${set.name} ${lang}: tabs match the number of tools`);
    ok(html.includes('id="at-data"') && html.includes("/assets/advisory-tools/page.js"), `${set.name} ${lang}: data block and script`);
    ok(/<div class="at[^"]*"[^>]* hidden>/.test(html), `${set.name} ${lang}: block stays hidden until the script runs`);
    ok(html.includes(shared.privacy[lang]), `${set.name} ${lang}: privacy line present`);
    // the diagnostics show one statement at a time: every statement, and the opening choice where there is one, is a step
    const steps = content.tools.filter((t) => t.kind === "quiz").reduce((n, t) => n + t.questions.length + (t.select ? 1 : 0), 0);
    ok((html.match(/<fieldset class="at-q[ "]/g) || []).length === steps, `${set.name} ${lang}: ${steps} steps in the diagnostics`);
    ok((html.match(/data-at-sheet/g) || []).length === set.count && content.tools.every((t) => html.includes(t.caveat[lang])), `${set.name} ${lang}: each tool has a result sheet that carries its caveat`);
    ok(!/<select[^>]*name="(unit|raise_type|entry_mode)"/.test(html), `${set.name} ${lang}: currency and opening choices are not drop-downs`);
  }
}
ok(/80%.*50%.*20%/.test(shared.tools.find((t) => t.key === "plan").strings.weights.en), "plan tool states its weights");
ok(!existsSync("_site") || (existsSync("_site/assets/advisory-tools/calc.js") && existsSync("_site/assets/advisory-tools/page.js")), "scripts copied to the site");

if (failed) { console.error(`check-advisory-tools: ${failed} failure(s)`); process.exit(1); }
console.log("check-advisory-tools: arithmetic, content and pages pass");
