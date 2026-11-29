// The benchmark loader must accept the Benchmark tool's export and refuse anything that could carry names or text.
import { readFileSync } from "node:fs";
import { checkBenchmark, loadBenchmarks } from "../lib/benchmarks.js";

const good = JSON.parse(readFileSync("scripts/fixtures/benchmark-sample.json", "utf8"));
const clone = () => structuredClone(good);
let fails = 0;
const expect = (name, errs, ok) => { const pass = ok ? errs.length === 0 : errs.length > 0; if (!pass) { fails++; console.error(`FAIL ${name}: ${errs.join("; ") || "accepted"}`); } else console.log(`ok   ${name}`); };

expect("the tool's export is accepted", checkBenchmark(good), true);
let d = clone(); d.files = ["PT Contoh Tbk.pptx"]; expect("an extra top-level key is refused", checkBenchmark(d), false);
d = clone(); d.measures[0].company = "PT Contoh Tbk"; expect("an extra key in a measure is refused", checkBenchmark(d), false);
d = clone(); d.decks = "PT Contoh"; expect("text where a count belongs is refused", checkBenchmark(d), false);
d = clone(); d.measures[0].label.en = "<script>x</script>"; expect("markup in a label is refused", checkBenchmark(d), false);
d = clone(); d.measures[0].key = "custom"; expect("an unknown measure is refused", checkBenchmark(d), false);
d = clone(); d.measures[0].decks = d.measures[0].of + 1; expect("more decks than measured is refused", checkBenchmark(d), false);
d = clone(); d.buckets[0].decks += 1; expect("buckets that do not add up are refused", checkBenchmark(d), false);
d = clone(); d.format = "other"; expect("another format is refused", checkBenchmark(d), false);
d = clone(); d.measures[0].share = 140; expect("a share above 100 is refused", checkBenchmark(d), false);
// A fresh export from the Benchmark tool itself, on its test decks, must pass the website's check and carry no file name.
{ const T = "../tools/magic-layers/";
  const [P, C, BM, M, Q] = await Promise.all(["app/js/audit/pptx.js", "app/js/audit/checks.js", "app/js/audit/benchmark.js", "test/messy-deck.mjs", "test/quarter-decks.mjs"].map((f) => import(T + f)));
  const { q2, q3 } = Q.quarterDecks(P.finishDeck), md = M.messyDeck(P.finishDeck);
  const rows = [[md, "PT Rahasia Tbk - draft.pptx"], [q2, "Q2 board.pptx"], [q3, "Q3 board.pptx"]].map(([deck, name]) => BM.deckMetrics(deck, C.audit(deck, {}), name));
  const w = JSON.parse(JSON.stringify(BM.websiteFigures(BM.aggregate(rows), { title: " Study ", period: "2026" })));
  expect("a fresh export from the Benchmark tool is accepted", checkBenchmark(w), true);
  expect("the export carries no file name", /Rahasia|board\.pptx|draft\.pptx/i.test(JSON.stringify(w)) ? ["a file name is in the export"] : [], true); }
let loaded = 0; try { loaded = Object.keys(loadBenchmarks()).length; console.log(`ok   content/benchmarks: ${loaded} file(s) valid`); } catch (e) { fails++; console.error(String(e.message)); }
if (fails) { console.error(`${fails} benchmark check(s) failed`); process.exit(1); }
