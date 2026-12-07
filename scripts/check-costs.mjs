// The zero-cost rule (docs/operations-playbook.md, section 11): the site and the tools run at no cost.
// This prints a warning in the build log when a setting that can lead to a charge is switched on. It never stops a build:
// switching one of these on is a decision, and the warning is there so that it is made knowingly.
import { readFileSync } from "node:fs";

export function costWarnings(cfg, env = {}) {
  const w = [], on = (v) => v === true || v === "1";
  if (cfg.analytics && cfg.analytics.plausibleDomain) w.push("analytics.plausibleDomain is set: Plausible is a paid subscription. Cloudflare Web Analytics is free.");
  if ((cfg.uploads && on(cfg.uploads.enabled)) || on(env.UPLOADS)) w.push("Uploads are on: Cloudflare R2 is free up to its monthly allowance and charged beyond it. Keep the 30-day deletion rule and a billing notification for R2.");
  if ((cfg.portal && on(cfg.portal.enabled)) || on(env.PORTAL)) w.push("The client portal is on: it stores files in Cloudflare R2, free up to its monthly allowance and charged beyond it. Keep a billing notification for R2.");
  if (env.ANTHROPIC_API_KEY) w.push("An AI key is set in the build environment: AI calls are charged per use. The site itself needs no key.");
  return w;
}

if (process.argv[1] && process.argv[1].endsWith("check-costs.mjs")) {
  const w = costWarnings(JSON.parse(readFileSync("site.config.json", "utf8")), process.env);
  if (!w.length) console.log("[costs] Nothing that can be charged is switched on.");
  else console.warn(`[costs] ${w.length} setting${w.length > 1 ? "s" : ""} can lead to a charge (docs/operations-playbook.md, section 11):\n  - ${w.join("\n  - ")}`);
  if (process.argv.includes("--self-test")) {
    const t = costWarnings({ analytics: { plausibleDomain: "x.com" }, uploads: { enabled: true }, portal: { enabled: false } }, { PORTAL: "1", ANTHROPIC_API_KEY: "k" });
    const none = costWarnings({ analytics: { plausibleDomain: "", cloudflareToken: "t" }, uploads: { enabled: false }, portal: { enabled: false } }, {});
    if (t.length !== 4 || none.length) { console.error("[costs] self-test failed", t, none); process.exit(1); }
    console.log("  ok    cost check: each chargeable setting is named, and the free configuration raises nothing");
  }
}
