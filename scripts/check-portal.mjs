// The client portal function (functions/api/portal/[[path]].js), run in Node with real RS256 tokens signed here and an
// in-memory bucket: who gets in, who sees which client, and everything it refuses.
const { handle, verifyAccessJwt, clientsFor, safePath } = await import("../functions/api/portal/[[path]].js");
let failed = 0; const check = (name, ok, detail = "") => { console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok || !detail ? "" : `  (${detail})`}`); if (!ok) failed++; };

const b64u = (b) => Buffer.from(b).toString("base64url");
const pair = async () => crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const [k1, k2] = [await pair(), await pair()];
const jwk = async (k, kid) => ({ ...(await crypto.subtle.exportKey("jwk", k.publicKey)), kid, alg: "RS256", use: "sig" });
const TEAM = "metanoia-test.cloudflareaccess.com", ISS = `https://${TEAM}`, AUD = "aud-portal-123";
const sign = async (claims, k = k1, kid = "k1") => { const h = b64u(JSON.stringify({ alg: "RS256", kid, typ: "JWT" })), p = b64u(JSON.stringify(claims)); const s = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", k.privateKey, new TextEncoder().encode(`${h}.${p}`)); return `${h}.${p}.${b64u(new Uint8Array(s))}`; };
const now = Math.floor(Date.now() / 1000), claims = (email, o = {}) => ({ email, aud: [AUD], iss: ISS, iat: now, nbf: now, exp: now + 3600, ...o });
let jwks = { keys: [await jwk(k1, "k1")] }, certCalls = 0;
const fetcher = async (u) => { certCalls++; return u === `${ISS}/cdn-cgi/access/certs` ? new Response(JSON.stringify(jwks), { status: 200 }) : new Response("no", { status: 404 }); };

// in-memory R2
const objects = new Map(), put = (k, body, type = "application/pdf", at = "2026-11-20T08:00:00Z") => objects.set(k, { body: new TextEncoder().encode(body), type, uploaded: new Date(at) });
put("_portal/clients.json", JSON.stringify({ clients: [{ key: "acme", name: "PT Acme Tbk", emails: ["cfo@acme.co.id"] }, { key: "beta", name: "PT Beta", domains: ["beta.co.id"] }, { key: "Bad Key", name: "x", emails: ["cfo@acme.co.id"] }] }), "application/json");
put("clients/acme/template/Acme master.potx", "potx", "application/vnd.openxmlformats-officedocument.presentationml.template", "2026-11-01T00:00:00Z");
put("clients/acme/reports/Q3 board deck audit.pdf", "pdf-q3", "application/pdf", "2026-11-21T00:00:00Z");
put("clients/acme/reports/Q2 board deck audit.pdf", "pdf-q2", "application/pdf", "2026-08-21T00:00:00Z");
put("clients/acme/readme.txt", "hello");
put("clients/acme/charts/", "");
put("clients/beta/guide/Beta guide.pdf", "beta");
const PORTAL = {
  get: async (k) => { const o = objects.get(k); return o ? { body: o.body, size: o.body.length, httpMetadata: { contentType: o.type }, text: async () => new TextDecoder().decode(o.body) } : null; },
  list: async ({ prefix, cursor, limit }) => { const ks = [...objects.keys()].filter((k) => k.startsWith(prefix)).sort(), start = cursor ? Number(cursor) : 0, page = ks.slice(start, start + Math.min(limit, 2));
    return { objects: page.map((k) => ({ key: k, size: objects.get(k).body.length, uploaded: objects.get(k).uploaded })), truncated: start + 2 < ks.length, cursor: String(start + 2) }; },
};
const env = { PORTAL, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, PORTAL_ADMINS: "reza@firm.example, team@firm.example" };
const call = async (path, query = "", token = null, e = env, o = {}) => {
  const headers = token ? (o.cookie ? { cookie: `other=1; CF_Authorization=${token}` } : { "cf-access-jwt-assertion": token }) : {};
  const r = await handle({ request: new Request(`https://www.metanoiaadvisors.com/api/portal/${path}${query}`, { method: o.method || "GET", headers }), env: e, params: { path: [path] } }, fetcher);
  const type = r.headers.get("content-type") || ""; return { status: r.status, h: r.headers, j: type.includes("json") ? await r.json() : null, t: type.includes("json") ? "" : await r.text() };
};
console.log("Client portal");

check("paths: no climbing out of the client's folder", safePath("reports/a.pdf") && !safePath("../beta/guide/Beta guide.pdf") && !safePath("reports/../../beta/x") && !safePath("/abs") && !safePath("a//b") && !safePath("dir/") && !safePath("a\\b") && !safePath(""));
check("who sees what: by address, by domain, admins see all, bad keys ignored", clientsFor("cfo@acme.co.id", JSON.parse(new TextDecoder().decode(objects.get("_portal/clients.json").body))).clients.map((c) => c.key).join() === "acme"
  && clientsFor("anyone@beta.co.id", { clients: [{ key: "beta", domains: ["beta.co.id"] }] }).clients.length === 1 && clientsFor("x@notbeta.co.id", { clients: [{ key: "beta", domains: ["beta.co.id"] }] }).clients.length === 0
  && clientsFor("team@firm.example", { clients: [{ key: "a" }, { key: "b" }] }, env.PORTAL_ADMINS).admin);

const good = await sign(claims("CFO@acme.co.id"));
check("a valid Access token gives the signed-in address", (await verifyAccessJwt(good, { jwks, aud: AUD, iss: ISS })) === "cfo@acme.co.id");
const bad = { expired: await sign(claims("cfo@acme.co.id", { exp: now - 10 })), audience: await sign(claims("cfo@acme.co.id", { aud: ["other"] })), issuer: await sign(claims("cfo@acme.co.id", { iss: "https://evil.cloudflareaccess.com" })),
  otherKey: await sign(claims("cfo@acme.co.id"), k2, "k1"), unknownKid: await sign(claims("cfo@acme.co.id"), k2, "k9"), noEmail: await sign(claims(undefined)), future: await sign(claims("cfo@acme.co.id", { nbf: now + 600 })),
  none: `${b64u(JSON.stringify({ alg: "none", kid: "k1" }))}.${b64u(JSON.stringify(claims("cfo@acme.co.id")))}.`, tampered: good.replace(/\.([^.]+)\./, (m, p) => `.${b64u(JSON.stringify(claims("admin@firm.example")))}.`), garbage: "abc" };
const outcomes = {}; for (const [k, t] of Object.entries(bad)) outcomes[k] = (await call("me", "", t)).status;
check("refused tokens: expired, other audience, other issuer, wrong key, unknown key, no email, not yet valid, unsigned, tampered, garbage", Object.values(outcomes).every((s) => s === 401), JSON.stringify(outcomes));
check("no token, no data", (await call("me")).status === 401);
check("not set up: 503 for every call until the bucket and both Access settings exist", (await call("me", "", good, { PORTAL })).status === 503 && (await call("me", "", good, { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD })).status === 503);
check("only GET is answered", (await call("me", "", good, env, { method: "POST" })).status === 405);

const me = await call("me", "", good, env, { cookie: true });
check("the cookie works as well as the header; a client sees only its own folder", me.status === 200 && me.j.email === "cfo@acme.co.id" && !me.j.admin && me.j.clients.map((c) => c.key).join() === "acme", JSON.stringify(me.j));
const files = await call("files", "?client=acme", good);
check("files: every file across pages of the listing, by section and newest first; folders and empty markers left out", files.status === 200 && files.j.files.map((f) => f.path).join("|") === "readme.txt|reports/Q3 board deck audit.pdf|reports/Q2 board deck audit.pdf|template/Acme master.potx" && files.j.files[0].section === "other" && files.j.files[1].section === "reports" && files.h.get("cache-control") === "private, no-store", JSON.stringify(files.j));
const dl = await call("file", `?client=acme&path=${encodeURIComponent("reports/Q3 board deck audit.pdf")}`, good);
check("download: the file, as an attachment, never cached", dl.status === 200 && dl.t === "pdf-q3" && dl.h.get("content-type") === "application/pdf" && /attachment; filename="Q3 board deck audit.pdf"/.test(dl.h.get("content-disposition")) && dl.h.get("cache-control") === "private, no-store", JSON.stringify([dl.status, dl.h.get("content-disposition")]));
const other = [await call("files", "?client=beta", good), await call("file", `?client=beta&path=${encodeURIComponent("guide/Beta guide.pdf")}`, good), await call("file", `?client=acme&path=${encodeURIComponent("../beta/guide/Beta guide.pdf")}`, good), await call("file", "?client=acme&path=reports/missing.pdf", good), await call("file", `?client=acme&path=${encodeURIComponent("_portal/clients.json")}`, good), await call("nothing", "", good)];
check("refused: another client's list and file, climbing out, a missing file, the registry, unknown calls", other.map((r) => r.status).join() === "403,403,400,404,404,404", other.map((r) => r.status).join());
const stranger = await call("me", "", await sign(claims("someone@gmail.com")));
check("signed in but on no client's list: an empty list, nothing else", stranger.status === 200 && stranger.j.clients.length === 0 && (await call("files", "?client=acme", await sign(claims("someone@gmail.com")))).status === 403);
const admin = await call("me", "", await sign(claims("reza@firm.example")));
check("the firm's addresses see every client", admin.j.admin && admin.j.clients.map((c) => c.key).join() === "acme,beta");
check("made-up tokens do not make the function fetch keys again and again", certCalls === 1, String(certCalls));
jwks = { keys: [await jwk(k2, "k2")] }; const calls = certCalls, realNow = Date.now, t2 = await sign(claims("cfo@acme.co.id"), k2, "k2");
const soon = await call("me", "", t2); Date.now = () => realNow() + 31000; const later = await call("me", "", t2); Date.now = realNow;
check("rotated keys: fetched again once a token names a new key, at most every 30 seconds", soon.status === 401 && later.status === 200 && certCalls === calls + 1, `${soon.status} ${later.status} ${certCalls - calls}`);
console.log(failed ? `\nFAILED: ${failed}` : "\nPortal function OK."); process.exit(failed ? 1 : 0);
