// Cloudflare Pages Function: the client portal's data. GET /api/portal/me, /api/portal/files?client=…, /api/portal/file?client=…&path=…
//
// Who may see what never lives in this repository (it is public). Everything private is in an R2 bucket:
//   _portal/clients.json              {"clients":[{"key":"acme","name":"PT Acme Tbk","emails":["cfo@acme.co.id"],"domains":[]}]}
//   clients/<key>/<section>/<file>    the client's files; <section> is template, charts, guide, reports or any other folder name
// Sign-in is Cloudflare Access (one-time code by email) in front of the portal pages and this endpoint. Access passes a signed
// token with each request; it is verified here against the team's public keys, so a request that reaches the function any
// other way (the pages.dev address, a forged header) gets nothing.
//
// Bindings and settings (Cloudflare → Workers & Pages → the project → Settings):
//   PORTAL               R2 bucket binding (required; without it, or without the two Access settings, every call answers 503)
//   ACCESS_TEAM_DOMAIN   the Zero Trust team domain, e.g. metanoia.cloudflareaccess.com
//   ACCESS_AUD           the Access application's audience tag
//   PORTAL_ADMINS        optional: comma-separated addresses of the firm's people, who see every client

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
const KEY = /^[a-z0-9-]{1,60}$/;

/* ---------- the Access token ---------- */
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const text = (b) => new TextDecoder().decode(b);
export const teamOrigin = (d) => `https://${String(d || "").trim().replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

// The signed-in address, or null. jwks: the team's public keys ({ keys: [...] }).
export async function verifyAccessJwt(token, { jwks, aud, iss, now = Date.now() }) {
  try {
    const [h, p, s] = String(token || "").split("."); if (!h || !p || !s) return null;
    const head = JSON.parse(text(b64u(h))), body = JSON.parse(text(b64u(p)));
    if (head.alg !== "RS256") return null;
    const jwk = (jwks?.keys || []).find((k) => k.kid === head.kid); if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(s), new TextEncoder().encode(`${h}.${p}`)))) return null;
    const auds = Array.isArray(body.aud) ? body.aud : [body.aud];
    if (!aud || !auds.includes(aud) || body.iss !== iss) return null;
    if (typeof body.exp !== "number" || body.exp * 1000 <= now) return null;
    if (typeof body.nbf === "number" && body.nbf * 1000 > now + 60000) return null;
    return typeof body.email === "string" && body.email.includes("@") ? body.email.trim().toLowerCase() : null;
  } catch (e) { return null; }
}
let certs = { url: "", at: 0, jwks: null };
async function signedIn(request, env, fetcher) {
  const iss = teamOrigin(env.ACCESS_TEAM_DOMAIN), url = `${iss}/cdn-cgi/access/certs`;
  const token = request.headers.get("cf-access-jwt-assertion") || (request.headers.get("cookie") || "").match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1] || "";
  if (!token) return null;
  let kid = ""; try { kid = JSON.parse(text(b64u(token.split(".")[0]))).kid || ""; } catch (e) { return null; }
  const known = () => (certs.jwks?.keys || []).some((k) => k.kid === kid);
  // Keys are fetched when missing or an hour old, and again when a token names a key not seen yet (Access rotates its
  // keys), at most every 30 seconds so that made-up tokens cannot make the function fetch on every request.
  if (certs.url !== url || !certs.jwks || Date.now() - certs.at > 3600000 || (!known() && Date.now() - certs.at > 30000)) {
    const r = await fetcher(url).catch(() => null); if (!r || !r.ok) return null;
    try { certs = { url, at: Date.now(), jwks: await r.json() }; } catch (e) { return null; }
  }
  return verifyAccessJwt(token, { jwks: certs.jwks, aud: String(env.ACCESS_AUD).trim(), iss });
}

/* ---------- who sees which client ---------- */
export function clientsFor(email, registry, admins = "") {
  const all = (registry?.clients || []).filter((c) => c && KEY.test(c.key || ""));
  const admin = String(admins).split(",").map((a) => a.trim().toLowerCase()).filter(Boolean).includes(email);
  if (admin) return { admin, clients: all };
  const domain = email.split("@")[1];
  return { admin, clients: all.filter((c) => (c.emails || []).some((e) => String(e).trim().toLowerCase() === email) || (c.domains || []).some((d) => String(d).trim().toLowerCase() === domain)) };
}
export const safePath = (p) => typeof p === "string" && p.length > 0 && p.length <= 512 && !p.startsWith("/") && !p.endsWith("/") && !p.includes("\\") && !p.split("/").some((s) => s === "" || s === "." || s === "..");

async function listAll(bucket, prefix) {
  const out = []; let cursor;
  do { const r = await bucket.list({ prefix, cursor, limit: 1000 }); out.push(...r.objects); cursor = r.truncated ? r.cursor : undefined; } while (cursor && out.length < 5000);
  return out;
}
const disposition = (name) => `attachment; filename="${name.replace(/[^\x20-\x7e]|["\\]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`;

export async function handle({ request, env, params }, fetcher = fetch) {
  if (!env.PORTAL || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return json(503, { error: "not_configured" });
  if (request.method !== "GET") return json(405, { error: "method" });
  const email = await signedIn(request, env, fetcher);
  if (!email) return json(401, { error: "sign_in" });
  let registry = null;
  try { const o = await env.PORTAL.get("_portal/clients.json"); registry = o ? JSON.parse(await o.text()) : { clients: [] }; } catch (e) { return json(500, { error: "registry" }); }
  const { admin, clients } = clientsFor(email, registry, env.PORTAL_ADMINS);
  const what = [].concat(params?.path || [])[0] || "", url = new URL(request.url);
  if (what === "me") return json(200, { email, admin, clients: clients.map((c) => ({ key: c.key, name: String(c.name || c.key) })) });
  const client = clients.find((c) => c.key === url.searchParams.get("client"));
  if (what !== "files" && what !== "file") return json(404, { error: "not_found" });
  if (!client) return json(403, { error: "forbidden", email });
  const prefix = `clients/${client.key}/`;
  if (what === "files") {
    const files = (await listAll(env.PORTAL, prefix)).filter((o) => !o.key.endsWith("/") && o.size > 0).map((o) => {
      const path = o.key.slice(prefix.length), parts = path.split("/");
      return { path, section: parts.length > 1 ? parts[0] : "other", name: parts[parts.length - 1], size: o.size, uploaded: new Date(o.uploaded).toISOString() };
    }).sort((a, b) => a.section.localeCompare(b.section) || b.uploaded.localeCompare(a.uploaded) || a.name.localeCompare(b.name));
    return json(200, { client: { key: client.key, name: String(client.name || client.key) }, files });
  }
  const path = url.searchParams.get("path");
  if (!safePath(path)) return json(400, { error: "path" });
  const obj = await env.PORTAL.get(prefix + path);
  if (!obj) return json(404, { error: "not_found" });
  console.log(JSON.stringify({ event: "portal-download", email, client: client.key, path }));
  return new Response(obj.body, { status: 200, headers: { "content-type": obj.httpMetadata?.contentType || "application/octet-stream", "content-length": String(obj.size), "content-disposition": disposition(path.split("/").pop()), "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}

export const onRequest = (ctx) => handle(ctx);
