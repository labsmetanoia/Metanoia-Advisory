// Benchmark figures for the flagship article: files exported by the Benchmark tool ("Website figures") into
// content/benchmarks/. The repository is public, so a file is accepted only if it holds exactly the shape the tool
// writes: counts, shares and the tool's own measure labels. Any other key, or any text where a number belongs,
// stops the build, so a file with deck names, company names or slide text can never be published by mistake.
import { readJsonDir } from "./content.js";

const MEASURES = new Set(["mismatch", "arithmetic", "headline", "precision", "no-source", "label-titles", "no-summary", "no-ask", "dense",
  "duplicate-title", "no-title", "language", "draft-marks", "hidden-text", "small-type", "title-drift", "off-slide", "fonts", "pictures", "page-number"]);
const PILLARS = new Set(["numbers", "structure", "design"]);
const TOP = ["format", "version", "title", "period", "generated", "decks", "pptx", "pdf", "failed", "languages", "medians", "withFix", "mostlyAction", "measures", "buckets"];

export function checkBenchmark(d, file = "file") {
  const errs = [], bad = (m) => errs.push(`benchmarks/${file}: ${m}`);
  const int = (v, max = 1e6) => Number.isInteger(v) && v >= 0 && v <= max;
  const pct = (v) => int(v, 100);
  const keys = (o, allowed, where) => { if (!o || typeof o !== "object" || Array.isArray(o)) { bad(`${where} must be an object`); return false; }
    for (const k of Object.keys(o)) if (!allowed.includes(k)) bad(`${where} has a key the Benchmark tool does not write: "${k}"`); return true; };
  const text = (v, max, where) => { if (typeof v !== "string" || v.length > max || /[<>]/.test(v)) bad(`${where} must be plain text of at most ${max} characters`); };
  const { _file, ...o } = d;
  if (!keys(o, TOP, "the file")) return errs;
  for (const k of TOP) if (!(k in o)) bad(`missing "${k}"`);
  if (o.format !== "metanoia-benchmark" || o.version !== 1) bad("not a Benchmark tool export (format/version)");
  text(o.title, 160, "title"); text(o.period, 80, "period");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.generated || "")) bad("generated must be a date");
  for (const k of ["decks", "pptx", "pdf", "failed"]) if (!int(o[k])) bad(`${k} must be a whole number`);
  if (int(o.decks) && o.pptx + o.pdf !== o.decks) bad("pptx + pdf must equal decks");
  if (keys(o.languages, ["en", "id"], "languages") && !(int(o.languages.en) && int(o.languages.id))) bad("languages must be counts");
  if (keys(o.medians, ["slides", "wordsPerSlide", "actionShare", "findings"], "medians")) {
    for (const k of ["slides", "wordsPerSlide", "findings"]) if (!int(o.medians[k])) bad(`medians.${k} must be a whole number`);
    if (!pct(o.medians.actionShare)) bad("medians.actionShare must be 0 to 100"); }
  if (!pct(o.withFix) || !pct(o.mostlyAction)) bad("withFix and mostlyAction must be 0 to 100");
  if (!Array.isArray(o.measures) || !o.measures.length) bad("measures must be a list");
  else for (const [i, m] of o.measures.entries()) { const w = `measures[${i}]`;
    if (!keys(m, ["key", "pillar", "label", "decks", "of", "share", "only"], w)) continue;
    if (!MEASURES.has(m.key)) bad(`${w}.key "${m.key}" is not a Benchmark measure`);
    if (!PILLARS.has(m.pillar)) bad(`${w}.pillar must be numbers, structure or design`);
    if (keys(m.label, ["en", "id"], `${w}.label`)) { text(m.label.en, 120, `${w}.label.en`); text(m.label.id, 120, `${w}.label.id`); }
    if (!int(m.decks) || !int(m.of) || m.decks > m.of || m.of > o.decks) bad(`${w}: decks and of must be counts with decks ≤ of ≤ decks in the study`);
    if (!(m.share === null ? m.of === 0 : pct(m.share))) bad(`${w}.share must be 0 to 100 (or null when no deck applies)`);
    if (![null, "pptx", "long"].includes(m.only)) bad(`${w}.only must be null, "pptx" or "long"`); }
  if (!Array.isArray(o.buckets) || o.buckets.length !== 4) bad("buckets must be the tool's four ranges");
  else { for (const [i, b] of o.buckets.entries()) if (!keys(b, ["lo", "hi", "decks"], `buckets[${i}]`) || !pct(b.lo) || !pct(b.hi) || !int(b.decks)) bad(`buckets[${i}] must be lo, hi and a count`);
    if (o.buckets.reduce((a, b) => a + (b.decks || 0), 0) !== o.decks) bad("the buckets must add up to the decks in the study"); }
  return errs;
}

export function loadBenchmarks(dir = "content/benchmarks") {
  const out = {}, errs = [];
  for (const d of readJsonDir(dir)) {
    const key = d._file.replace(/\.json$/, "");
    if (!/^[a-z0-9-]+$/.test(key)) errs.push(`benchmarks/${d._file}: name the file with lower-case letters, digits and hyphens`);
    errs.push(...checkBenchmark(d, d._file));
    const { _file, ...o } = d; out[key] = o;
  }
  if (errs.length) throw new Error(`Benchmark figures rejected:\n  ${errs.join("\n  ")}`);
  return out;
}
