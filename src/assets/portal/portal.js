// The client portal page. Sign-in happens before the page loads (Cloudflare Access); this script asks the portal
// function who is signed in and lists that client's files. Nothing about any client is in the page itself.
const $ = (id) => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const T = JSON.parse($("pt-strings").textContent), fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? v[k] : ""));
const ORDER = ["template", "charts", "guide", "reports"];
const status = (msg, kind = "") => { const s = $("pt-status"); s.textContent = msg; s.className = `portal__status${kind ? ` portal__status--${kind}` : ""}`; s.hidden = !msg; };
const size = (n) => { const f = new Intl.NumberFormat(T.locale, { maximumFractionDigits: 1 }); return n < 1024 * 1024 ? `${f.format(Math.max(1, Math.round(n / 1024)))} KB` : `${f.format(n / 1024 / 1024)} MB`; };
const day = (iso) => new Date(iso).toLocaleDateString(T.locale, { day: "numeric", month: "short", year: "numeric" });
const get = async (path) => { const r = await fetch(`/api/portal/${path}`, { credentials: "same-origin", headers: { accept: "application/json" } }); let j = null; try { j = await r.json(); } catch (e) { /* not JSON: Access sent its sign-in page */ } return { status: j ? r.status : 401, j }; };

function signInAgain() { status(T.signIn, "warn"); const a = el("a", "btn btn--primary", T.signInBtn); a.href = location.pathname; $("pt-files").replaceChildren(a); }

async function show(client) {
  status(T.loading); $("pt-files").replaceChildren();
  const { status: code, j } = await get(`files?client=${encodeURIComponent(client)}`);
  if (code === 401) return signInAgain();
  if (code !== 200) return status(T.error, "error");
  status(j.files.length ? "" : T.empty);
  const groups = new Map(); for (const f of j.files) { if (!groups.has(f.section)) groups.set(f.section, []); groups.get(f.section).push(f); }
  const keys = [...groups.keys()].sort((a, b) => (ORDER.includes(a) ? ORDER.indexOf(a) : a === "other" ? 99 : 50) - (ORDER.includes(b) ? ORDER.indexOf(b) : b === "other" ? 99 : 50) || a.localeCompare(b));
  const out = [];
  for (const k of keys) {
    const fs = groups.get(k), sec = el("section", "portal__section"), h = el("h2", "", T.sections[k] || k.replace(/[-_]+/g, " "));
    h.appendChild(el("span", "portal__count", fs.length === 1 ? T.count1 : fill(T.count, { n: fs.length }))); sec.appendChild(h);
    const table = el("table", "portal__table"), head = el("tr"); for (const x of [T.file, T.updated, T.size, ""]) head.appendChild(el("th", "", x)); const thead = el("thead"); thead.appendChild(head); table.appendChild(thead);
    const body = el("tbody");
    for (const f of fs) { const tr = el("tr"); const name = el("td", "portal__name", f.path.split("/").slice(k === "other" ? 0 : 1).join(" / ")); tr.appendChild(name);
      tr.appendChild(el("td", "portal__date", day(f.uploaded))); tr.appendChild(el("td", "portal__size", size(f.size)));
      const td = el("td", "portal__dl"), a = el("a", "", T.download); a.href = `/api/portal/file?client=${encodeURIComponent(client)}&path=${encodeURIComponent(f.path)}`; a.setAttribute("download", f.name); a.setAttribute("aria-label", `${T.download}: ${f.name}`); td.appendChild(a); tr.appendChild(td); body.appendChild(tr); }
    table.appendChild(body); sec.appendChild(table); out.push(sec);
  }
  $("pt-files").replaceChildren(...out);
}

async function start() {
  const { status: code, j } = await get("me").catch(() => ({ status: 0 }));
  if (code === 503) return status(T.closed);
  if (code === 401) return signInAgain();
  if (code !== 200) return status(T.error, "error");
  $("pt-bar").hidden = false; $("pt-who").textContent = fill(T.signedIn, { email: j.email }); $("pt-note").hidden = false;
  if (!j.clients.length) return status(fill(T.noClient, { email: j.email }), "warn");
  if (j.clients.length === 1) $("pt-who").appendChild(el("span", "", ` · ${j.clients[0].name}`));
  const sel = $("pt-client");
  if (j.clients.length > 1) { for (const c of j.clients) { const o = el("option", "", c.name); o.value = c.key; sel.appendChild(o); } $("pt-client-field").hidden = false; sel.addEventListener("change", () => show(sel.value)); }
  await show(j.clients[0].key);
  document.documentElement.dataset.ready = "1";
}
start();
