// Minifies the stylesheet and script in _site after Eleventy writes them (the URLs already carry a content hash).
import { transform } from "esbuild";
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
for (const [file, loader] of [["_site/assets/css/main.css", "css"], ["_site/assets/js/main.js", "js"]]) {
  const before = statSync(file).size;
  const out = await transform(readFileSync(file, "utf8"), { loader, minify: true, target: loader === "js" ? "es2017" : undefined, charset: "utf8" });
  writeFileSync(file, out.code);
  console.log(`${file}: ${(before / 1024).toFixed(0)} KB → ${(out.code.length / 1024).toFixed(0)} KB`);
}

// Hosts other than Netlify (Cloudflare Pages sets CF_PAGES): drop the redirect rules written in Netlify-only syntax
// (a forced status such as "302!", or a condition such as "Language=id"). The plain 301 rules are understood by both.
if (!process.env.NETLIFY && (process.env.CF_PAGES || process.env.REDIRECTS_PLAIN) && existsSync("_site/_redirects")) {
  const lines = readFileSync("_site/_redirects", "utf8").split("\n"), kept = lines.filter((l) => l.trim().startsWith("#") || !l.trim() || !(/\s\d{3}!/.test(l) || /\s[A-Z][a-z]+=\S+\s*$/.test(l)));
  writeFileSync("_site/_redirects", kept.join("\n"));
  console.log(`_site/_redirects: ${lines.length - kept.length} Netlify-only rule(s) removed for this host`);
}

// IndexNow: on a production deploy at Cloudflare Pages, tell Bing (and the other IndexNow engines) which addresses exist,
// so new and changed pages are crawled without waiting to be discovered. The key below is public by design: the same
// value is served at /bb805ecb957a35c79c07068bd613fe59.txt, which is how the engines check that the site itself sent the list.
// A failure never stops the build. Set INDEXNOW=0 in the host's environment to switch it off.
if (process.env.CF_PAGES && process.env.CF_PAGES_BRANCH === "main" && process.env.INDEXNOW !== "0" && existsSync("_site/sitemap.xml")) {
  const key = "bb805ecb957a35c79c07068bd613fe59", urls = [...readFileSync("_site/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  try {
    if (!urls.length || !existsSync(`_site/${key}.txt`)) throw new Error("no addresses in the sitemap, or the key file is missing");
    const host = new URL(urls[0]).host;
    const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }), signal: AbortSignal.timeout(15000) });
    console.log(`IndexNow: ${urls.length} addresses sent, answer ${res.status}`);
  } catch (e) { console.warn(`IndexNow: not sent (${e.message})`); }
}
