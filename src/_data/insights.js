import { readJsonDir, publishable } from "../../lib/content.js";
import { loadBenchmarks } from "../../lib/benchmarks.js";
const items = readJsonDir("content/insights");
// An insight that shows benchmark figures must name a file that exists in content/benchmarks/.
const benchmarks = loadBenchmarks();
const missing = items.filter((i) => i.benchmark && !benchmarks[i.benchmark]).map((i) => `insights/${i._file}: benchmark "${i.benchmark}" has no file content/benchmarks/${i.benchmark}.json`);
if (missing.length) throw new Error(`Content validation failed:\n  ${missing.join("\n  ")}`);
export default publishable(items, "insights",
  ["key", "slug", "type", "title", "date", "readingTime", "summary", "body", "metaDescription"],
  { summary: 400, metaDescription: 155 }).sort((a, b) => new Date(b.date) - new Date(a.date));
