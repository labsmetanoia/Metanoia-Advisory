// Advisory decision tools: the page code. Reads the visitor's inputs, calls the pure functions in calc.js and draws
// the result on the white "sheet" beside the inputs. Nothing leaves the browser from this file; the "send this result"
// form is the site's ordinary form, handled by main.js, and this file only fills its two hidden fields when the visitor
// opens it.
import { viability, diagnose, planGap } from "./calc.js";

const root = document.querySelector("[data-at]");
const dataEl = document.getElementById("at-data");
if (root && dataEl) start(root, JSON.parse(dataEl.textContent));

function start(root, data) {
  const lang = document.documentElement.lang || "en";
  const C = data.common;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = reduced ? "auto" : "smooth";

  /* ---------- small helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  const fmt = (v, d = 1) => new Intl.NumberFormat(lang, { maximumFractionDigits: d }).format(v);
  const pad2 = (n) => String(n).padStart(2, "0");
  const yrs = (n) => fill(Number(fmt(n, 1)) === 1 || n === 1 ? C.year : C.years, { n: fmt(n, 1) });
  const named = (form, name) => form.querySelector(`[name="${name}"]`);
  const numOf = (form, name) => { const el = named(form, name); return el && el.value !== "" ? Number(el.value) : NaN; };
  const unitOf = (form) => form.querySelector("[data-at-unitpick]:checked");
  // A figure for display: the number large, the words around it small ("Rp 58.4 bn" -> small Rp, 58.4, small bn).
  const figure = (tpl, n, sign = "") => { const [a, b] = String(tpl).split("{n}"); return `${sign}${a && a.trim() ? `<small>${esc(a.trim())}</small> ` : ""}${esc(n)}${b && b.trim() ? ` <small>${esc(b.trim())}</small>` : ""}`; };
  const moneyOf = (form) => {
    const u = unitOf(form), tpl = u ? u.getAttribute("data-short") : "{n}";
    const parts = (v, signed) => { const a = Math.abs(v), d = a >= 100 ? 0 : a >= 10 ? 1 : 2; return { n: fmt(a, d), sign: v < 0 && Number(a.toFixed(d)) !== 0 ? "−" : signed && v > 0 ? "+" : "" }; };
    const money = (v, signed = false) => { const p = parts(v, signed); return p.sign + fill(tpl, { n: p.n }); };
    money.html = (v, signed = false) => { const p = parts(v, signed); return figure(tpl, p.n, p.sign); };
    return money;
  };
  const pctHtml = (v, d = 0) => figure("{n} %", fmt(v, d));
  const yrsHtml = (n) => figure(Number(fmt(n, 1)) === 1 || n === 1 ? C.year : C.years, fmt(n, 1));
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.top < window.innerHeight * 0.6; };

  /* ---------- the rail, deep links and the links on the four service cards ---------- */
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll(".at-panel"));
  const keys = panels.map((p) => p.dataset.tool);
  const rail = root.querySelector(".at-rail");
  // The inputs card follows the reader down a long result, but only where the whole card fits under the header.
  const wide = window.matchMedia ? window.matchMedia("(min-width: 1101px)") : { matches: false };
  function fit() { root.querySelectorAll(".at-panel:not([hidden]) .at-brief").forEach((el) => el.classList.toggle("is-fixed", wide.matches && el.offsetHeight + 120 <= window.innerHeight)); }
  window.addEventListener("resize", fit);
  function select(key, opts = {}) {
    if (!keys.includes(key)) return false;
    tabs.forEach((t) => { const on = t.id === "at-tab-" + key; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; if (on && opts.focus) t.focus(); });
    panels.forEach((p) => { p.hidden = p.dataset.tool !== key; });
    fit();
    if (opts.scroll) (rail || panels[keys.indexOf(key)]).scrollIntoView({ behavior: smooth, block: "start" });
    return true;
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { const key = t.id.replace("at-tab-", ""); select(key); history.replaceState(null, "", "#tool-" + key); });
    t.addEventListener("keydown", (e) => {
      const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      const to = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : move ? (i + move + tabs.length) % tabs.length : -1;
      if (to < 0) return;
      e.preventDefault(); select(keys[to], { focus: true }); history.replaceState(null, "", "#tool-" + keys[to]);
    });
  });
  const fromHash = () => { const m = /^#tool-([\w-]+)$/.exec(location.hash); if (m && select(m[1], { scroll: true })) return; if (location.hash === "#tools") root.scrollIntoView({ block: "start" }); };
  root.hidden = false;
  document.querySelectorAll("[data-at-link]").forEach((a) => {
    a.hidden = false;
    a.addEventListener("click", (e) => { const key = (a.getAttribute("href") || "").replace("#tool-", ""); if (!keys.includes(key)) return; e.preventDefault(); history.replaceState(null, "", "#tool-" + key); select(key, { scroll: true }); });
  });
  window.addEventListener("hashchange", fromHash);

  /* ---------- the optional "send this result" form, on the paper below the band ---------- */
  const lead = document.querySelector("[data-at-lead]");
  const leadForm = lead && lead.querySelector("form");
  let leadFor = null;
  const setLead = (tool, summary) => {
    if (!leadForm) return;
    leadForm.elements.tool.value = tool.tab;
    leadForm.elements.tool_result.value = summary;
    if (leadForm.elements.topic) leadForm.elements.topic.value = tool.topic || tool.service;
    lead.querySelector("[data-at-summary]").textContent = summary;
  };
  const openLead = (tool, summary) => {
    if (!lead) return;
    leadFor = tool.key; setLead(tool, summary); lead.hidden = false;
    lead.scrollIntoView({ behavior: smooth, block: "center" });
    const first = leadForm && !leadForm.hidden ? leadForm.elements.name : lead.querySelector("h4");
    if (first) first.focus({ preventScroll: true });
  };
  if (lead) { const close = lead.querySelector("[data-at-lead-close]"); if (close) close.addEventListener("click", () => { lead.hidden = true; leadFor = null; }); }

  /* ---------- drawing ---------- */
  const ICON = {
    pass: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    fail: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    part: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12h12"/></svg>',
  };
  const verdict = (state, text) => `<div class="at-verdict at-verdict--${state}"><span class="at-verdict__mark">${ICON[state]}</span><p class="at-out__head">${esc(text)}</p></div>`;
  const sub = (t) => `<p class="at-sub">${esc(t)}</p>`;
  const kpi = (label, valueHtml, note) => `<div class="at-kpi"><dt>${esc(label)}</dt><dd><span class="at-kpi__v">${valueHtml}</span>${note ? `<span class="at-kpi__n">${esc(note)}</span>` : ""}</dd></div>`;
  const points = (items, one) => `<ol class="at-true${one ? " at-true--one" : ""}">${items.map((t) => `<li><span>${rich(t)}</span></li>`).join("")}</ol>`;
  const empty = (t) => `<p class="at-out__empty">${esc(t)}</p>`;

  // Sensitivity: one row per driver, downside to the left of the centre line and upside to the right, worst first.
  function tornado(rows, labels, money) {
    const max = Math.max(1e-9, ...rows.map((r) => Math.max(Math.abs(r.down), Math.abs(r.up))));
    return `<div class="at-torn">${rows.map((r) => {
      const d = Math.min(50, (Math.abs(r.down) / max) * 50), u = Math.min(50, (Math.abs(r.up) / max) * 50);
      return `<div class="at-torn__row"><p class="at-torn__label">${esc(labels[r.key])}</p><div class="at-torn__track"><i class="at-torn__down" style="width:${d.toFixed(2)}%;right:50%"></i>${r.up ? `<i class="at-torn__up" style="width:${u.toFixed(2)}%;left:50%"></i>` : ""}</div><p class="at-torn__vals"><span>${esc(money(r.down, true))}</span>${r.up ? `<span>${esc(money(r.up, true))}</span>` : "<span></span>"}</p></div>`;
    }).join("")}</div>`;
  }

  // Cumulative value by year: one line, the zero line, and a reading that follows the pointer.
  function lineChart(values, alt, money, breakEven) {
    const n = values.length - 1, lo = Math.min(0, ...values), hi = Math.max(0, ...values), span = hi - lo || 1;
    const x = (t) => (n ? (t / n) * 100 : 0), y = (v) => 6 + (1 - (v - lo) / span) * 88;
    const pts = values.map((v, t) => `${x(t).toFixed(2)},${y(v).toFixed(2)}`);
    const area = `M0,${y(0).toFixed(2)} L${pts.join(" L")} L100,${y(0).toFixed(2)} Z`;
    const be = breakEven != null && breakEven <= n ? `<i class="at-chart__be" style="left:${x(breakEven).toFixed(2)}%;top:${y(0).toFixed(2)}%"></i>` : "";
    return `<div class="at-chart" data-at-chart><div class="at-chart__plot" role="img" aria-label="${esc(alt)}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="at-chart__area" d="${area}"/><line class="at-chart__zero" x1="0" x2="100" y1="${y(0).toFixed(2)}" y2="${y(0).toFixed(2)}"/><polyline class="at-chart__line" points="${pts.join(" ")}"/></svg>
      ${be}<i class="at-chart__cross" hidden></i><i class="at-chart__dot" style="left:100%;top:${y(values[n]).toFixed(2)}%"></i>
    </div><div class="at-chart__axis"><span>${esc(fill(C.yearN, { n: 0 }))}</span><span class="at-chart__read" data-at-read>${esc(fill(C.yearN, { n }))} · ${esc(money(values[n]))}</span><span>${esc(fill(C.yearN, { n }))}</span></div></div>`;
  }
  function wireChart(out, values, money) {
    const chart = out.querySelector("[data-at-chart]"); if (!chart) return;
    const plot = chart.querySelector(".at-chart__plot"), cross = chart.querySelector(".at-chart__cross"), dot = chart.querySelector(".at-chart__dot"), read = chart.querySelector("[data-at-read]");
    const n = values.length - 1, lo = Math.min(0, ...values), hi = Math.max(0, ...values), span = hi - lo || 1;
    const show = (t) => {
      const left = (n ? (t / n) * 100 : 0) + "%";
      cross.hidden = false; cross.style.left = left; dot.style.left = left; dot.style.top = 6 + (1 - (values[t] - lo) / span) * 88 + "%";
      read.textContent = fill(C.yearN, { n: t }) + " · " + money(values[t]);
    };
    plot.addEventListener("pointermove", (e) => { const r = plot.getBoundingClientRect(); show(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n)))); });
    plot.addEventListener("pointerleave", () => { show(n); cross.hidden = true; });
  }
  const figures = (head, rows, open) => `<details class="at-figs"${open ? " open" : ""}><summary>${esc(C.table)}</summary><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></details>`;

  // Bridge: floating bars on one scale, from revenue today to the target.
  function bridge(rows, alt) {
    const max = Math.max(1e-9, ...rows.map((r) => Math.max(r.from, r.to))) * 1.02;
    return `<div class="at-bridge" role="img" aria-label="${esc(alt)}">${rows.map((r) => {
      const a = Math.min(r.from, r.to), b = Math.max(r.from, r.to);
      return `<div class="at-bridge__row at-bridge__row--${r.kind}"><p class="at-bridge__label">${esc(r.label)}</p><div class="at-bridge__track"><i class="at-bridge__bar at-bridge__bar--${r.kind}" style="left:${((a / max) * 100).toFixed(2)}%;width:${Math.max(0.6, ((b - a) / max) * 100).toFixed(2)}%"></i></div><p class="at-bridge__val">${esc(r.value)}</p></div>`;
    }).join("")}</div>`;
  }

  // Scorecard: one row per area, one mark per statement. Filled = yes, half = partly, ring = no, small dot = not answered.
  function scorecard(tool, answers, d, done) {
    const label = (v) => (v === 2 ? tool.answerLabels.yes : v === 1 ? tool.answerLabels.partly : v === 0 ? tool.answerLabels.no : C.unanswered);
    const rows = d.areas.map((a) => {
      const qs = tool.questions.filter((q) => q.area === a.key);
      const dots = qs.map((q) => `<i class="at-dot at-dot--${q.id in answers ? answers[q.id] : "x"}"></i>`).join("");
      const weak = done && a.key === d.weakest.key && a.pct < 100;
      return `<div class="at-card__row${weak ? " is-weak" : ""}"><p>${esc(tool.areas[a.key])}</p><div class="at-dots" role="img" aria-label="${esc(qs.map((q) => label(answers[q.id])).join(", "))}">${dots}</div><p class="at-card__n">${done ? `${a.pct}<small>%</small>` : `${a.answered}<small>/${a.count}</small>`}</p></div>`;
    }).join("");
    const key = [[2, tool.answerLabels.yes], [1, tool.answerLabels.partly], [0, tool.answerLabels.no]].map(([v, t]) => `<span><i class="at-dot at-dot--${v}"></i>${esc(t)}</span>`).join("");
    return `<div class="at-card">${rows}</div><p class="at-legend" aria-hidden="true">${key}</p>`;
  }

  /* ---------- 1. Project viability ---------- */
  function viabilityView(tool, form, out) {
    const S = tool.strings, money = moneyOf(form);
    const inp = {}; ["investment", "revenue", "growth", "margin", "life", "build", "rate"].forEach((k) => (inp[k] = numOf(form, k)));
    if (!Object.values(inp).every(Number.isFinite) || inp.investment <= 0 || inp.revenue <= 0 || inp.life < 1 || inp.rate < 0 || inp.build < 0 || inp.growth <= -100) { out.innerHTML = empty(C.invalid); out.dataset.head = ""; return ""; }
    inp.life = Math.min(40, Math.round(inp.life)); inp.build = Math.min(10, Math.round(inp.build));
    const v = viability(inp), pass = v.npv > 0;
    const irrText = v.irr == null ? C.notAvailable : fmt(v.irr, 1) + "%";
    const pay = v.payback == null ? C.notReached : yrs(v.payback), dpay = v.discountedPayback == null ? C.notReached : yrs(v.discountedPayback);
    const items = [];
    if (pass) {
      items.push(fill(S.cashPass, { n: fmt(v.cashShortfall, 0) }), fill(S.overPass, { n: fmt(v.overrun, 0) }));
      items.push(v.delay === 0 ? S.delayNone : v.delay >= 10 ? S.delayMany : fill(S.delaySome, { n: yrs(v.delay) }));
      if (v.irr != null) items.push(fill(S.ratePass, { n: fmt(v.irr, 1) }));
    } else if (v.pvCash > 0) {
      items.push(fill(S.cashFail, { n: fmt((inp.investment / v.pvCash - 1) * 100, 0) }), fill(S.overFail, { n: fmt((1 - v.pvCash / inp.investment) * 100, 0) }));
    }
    const wasOpen = !!(out.querySelector("details") && out.querySelector("details").open);
    const head = pass ? S.headPass : S.headFail;
    out.innerHTML = `${verdict(pass ? "pass" : "fail", head)}
      <dl class="at-kpis">${kpi(S.kNpv, money.html(v.npv))}${kpi(S.kIrr, v.irr == null ? esc(C.notAvailable) : pctHtml(v.irr, 1), fill(S.kIrrNote, { rate: fmt(inp.rate, 1) }))}${kpi(S.kPayback, v.payback == null ? `<span class="at-kpi__w">${esc(C.notReached)}</span>` : yrsHtml(v.payback), fill(S.kPaybackNote, { n: dpay }))}</dl>
      ${items.length ? sub(S.trueTitle) + points(items) : ""}
      ${sub(S.sensTitle)}${tornado(v.sens, S.sens, money)}<p class="at-note">${esc(S.sensNote)} ${esc(S.reading)}</p>
      ${sub(S.chartTitle)}${lineChart(v.cumulative, S.chartAlt, money, v.discountedPayback)}
      ${figures([C.yearCol, S.chartTitle], v.cumulative.map((c, t) => [String(t), money(c)]), wasOpen)}`;
    wireChart(out, v.cumulative, money);
    out.dataset.head = head;
    return fill(S.summary, { investment: money(inp.investment), revenue: money(inp.revenue), growth: fmt(inp.growth, 1), margin: fmt(inp.margin, 1), life: inp.life, build: inp.build, rate: fmt(inp.rate, 1), npv: money(v.npv), irr: irrText, payback: pay });
  }

  /* ---------- 3. Plan and target ---------- */
  function planView(tool, form, out) {
    const S = tool.strings, money = moneyOf(form);
    const current = numOf(form, "current"), target = numOf(form, "target"), years = numOf(form, "years"), organic = numOf(form, "organic");
    if (![current, target, years, organic].every(Number.isFinite) || current <= 0 || target <= 0 || years < 1 || organic <= -100) { out.innerHTML = empty(C.invalid); out.dataset.head = ""; return ""; }
    if (target <= current) { out.innerHTML = empty(C.targetBelow); out.dataset.head = ""; return ""; }
    const initiatives = Array.from(form.querySelectorAll("[data-at-init]")).map((row) => { const [name, value] = row.querySelectorAll("input"), conf = row.querySelector("select"); return { name: name.value.trim(), value: Number(value.value) || 0, confidence: conf.value }; });
    const p = planGap({ current, target, years: Math.min(10, Math.round(years)), organic, initiatives });
    const gap = p.gapWeighted, head = gap <= 0 ? S.headFull : p.gapNominal <= 0 ? fill(S.headPaper, { n: fmt(p.coverWeighted, 0) }) : S.headShort;
    const rows = [
      { label: S.bToday, from: 0, to: current, kind: "base", value: money(current) },
      { label: S.bOrganic, from: current, to: p.base, kind: "organic", value: money(p.organicGain, true) },
      { label: S.bInitiatives, from: p.base, to: p.planWeighted, kind: "init", value: money(p.weighted, true) },
      gap > 0 ? { label: S.bGap, from: p.planWeighted, to: target, kind: "gap", value: money(gap) } : { label: S.bSurplus, from: target, to: p.planWeighted, kind: "surplus", value: money(-gap, true) },
      { label: S.bTarget, from: 0, to: target, kind: "target", value: money(target) },
    ];
    const notes = [];
    if (gap > 0) notes.push(fill(S.noteGap, { gap: money(gap) }));
    if (!p.items.length) notes.push(S.noteNone);
    if (p.items.length > 1 && p.largestShare >= 50) notes.push(fill(S.noteLargest, { name: p.largest.name || S.unnamed, n: fmt(p.largestShare, 0) }));
    const low = p.nominal > 0 ? (p.items.filter((i) => i.confidence === "low").reduce((s, i) => s + i.value, 0) / p.nominal) * 100 : 0;
    if (low >= 30) notes.push(fill(S.noteLow, { n: fmt(low, 0) }));
    if (!notes.length) notes.push(S.noteOk);
    const state = gap <= 0 ? "pass" : p.gapNominal <= 0 ? "part" : "fail";
    out.innerHTML = `${verdict(state, head)}
      <dl class="at-kpis at-kpis--4">${kpi(S.kCagr, pctHtml(p.requiredCagr, 1))}${kpi(S.kPaper, pctHtml(p.coverNominal))}${kpi(S.kWeighted, pctHtml(p.coverWeighted))}${kpi(gap > 0 ? S.kGap : S.kSurplus, money.html(Math.abs(gap)))}</dl>
      ${sub(S.bridgeTitle)}${bridge(rows, S.bridgeAlt)}
      ${sub(S.notesTitle)}${points(notes, true)}`;
    out.dataset.head = head;
    const named = p.items.map((i) => `${i.name || S.unnamed} ${money(i.value)} (${i.confidence})`).join("; ") || "-";
    return fill(S.summary, { current: money(current), target: money(target), years: Math.round(years), organic: fmt(organic, 1), initiatives: named, cagr: fmt(p.requiredCagr, 1), paper: fmt(p.coverNominal, 0), weighted: fmt(p.coverWeighted, 0), gap: money(Math.max(0, gap)) });
  }

  /* ---------- 2 and 4. The diagnostics ---------- */
  function quizView(tool, form, out) {
    const S = tool.strings, answers = {};
    tool.questions.forEach((q) => { const c = form.querySelector(`input[name="${q.id}"]:checked`); if (c) answers[q.id] = Number(c.value); });
    const d = diagnose(tool.questions, answers);
    const type = tool.select ? form.querySelector(`input[name="${tool.select.name}"]:checked`) : null;
    const typeText = type ? tool.select.options[type.value] : "";
    if (tool.context) tool.context.textContent = typeText;
    if (!d.complete) {
      out.innerHTML = `<div class="at-score at-score--pending"><p class="at-score__n">${d.answered}<small>/${d.total}</small></p><div><p class="at-out__head">${esc(C.pending)}</p><p class="at-note">${esc(fill(C.progress, { n: d.answered, total: d.total }))}</p></div></div>
        ${sub(S.areasTitle)}${scorecard(tool, answers, d, false)}`;
      if (tool.areaLinks) { tool.topic = tool.service; if (tool.talk) tool.talk.href = tool.talk.href.replace(/topic=[^#&]*/, "topic=" + tool.service); }
      out.dataset.head = ""; out.dataset.pending = "1"; return "";
    }
    const justDone = out.dataset.pending === "1";
    out.dataset.pending = "";
    const yes = tool.questions.filter((q) => answers[q.id] === 2).length;
    const area = tool.areas[d.weakest.key];
    // a tool whose areas belong to different services points to the service behind the weakest area
    const link = tool.areaLinks && d.open.length ? tool.areaLinks[d.weakest.key] : null;
    if (tool.areaLinks) { tool.topic = link ? link.key : tool.service; if (tool.talk) tool.talk.href = tool.talk.href.replace(/topic=[^#&]*/, "topic=" + tool.topic); }
    const byId = Object.fromEntries(tool.questions.map((q, i) => [q.id, { ...q, n: i + 1 }]));
    const tag = { 1: "partly", 0: "no" };
    const open = d.open.map((o) => { const q = byId[o.id]; return `<li class="at-open"><span class="at-open__tag at-open__tag--${tag[o.score]}">${esc(tool.answerLabels[tag[o.score]])}</span><div><p class="at-open__q">${esc(q.text)}</p><p class="at-open__ask"><span>${esc(S.expect)}</span> ${esc(q.ask)}</p></div></li>`; }).join("");
    out.innerHTML = `<div class="at-score at-score--${d.band}"><p class="at-score__n">${d.pct}<small>%</small></p><div><p class="at-out__head">${esc(S.bands[d.band])}</p><p class="at-note">${esc(fill(C.scoreNote, { yes, total: d.total }))}</p></div></div>
      ${sub(S.areasTitle)}${scorecard(tool, answers, d, true)}
      ${d.open.length ? `<div class="at-start"><p class="at-start__t">${esc(fill(S.weakest, { area }))}</p>${link ? `<p class="at-next">${esc(S.serviceLink)} <a href="${esc(link.url)}">${esc(link.title)}</a></p>` : ""}</div>` : ""}
      ${sub(S.openTitle)}${d.open.length ? `<ol class="at-opens">${open}</ol>` : `<p class="at-note at-note--lead">${esc(S.openNone)}</p>`}
      ${S.order ? `${sub(S.orderTitle)}<p class="at-note at-note--lead">${esc(S.order)}</p>` : ""}
      ${type && S.notes && S.notes[type.value] ? `<p class="at-note at-note--box">${esc(S.notes[type.value])}</p>` : ""}`;
    out.dataset.head = d.pct + "%. " + S.bands[d.band];
    if (justDone && !inView(tool.sheet)) tool.sheet.scrollIntoView({ behavior: smooth, block: "start" });
    const openText = d.open.map((o) => `${byId[o.id].n} (${tag[o.score]})`).join(", ") || "-";
    return fill(S.summary, { pct: d.pct, yes, total: d.total, area, open: openText, type: typeText });
  }

  // One statement at a time. A pointer answer moves on by itself; with the keyboard the arrow keys choose and Enter or
  // Next moves on, so that changing an answer with the arrows never skips a statement.
  function stepper(tool, form, sheet) {
    const steps = Array.from(form.querySelectorAll("[data-at-q]"));
    const offset = steps[0] && steps[0].hasAttribute("data-at-pick") ? 1 : 0, total = tool.questions.length;
    const areaEl = form.querySelector("[data-at-area]"), countEl = form.querySelector("[data-at-count]"), ticksEl = form.querySelector("[data-at-ticks]");
    const back = form.querySelector("[data-at-back]"), next = form.querySelector("[data-at-next]"), nextLabel = form.querySelector("[data-at-next-label]");
    ticksEl.innerHTML = tool.questions.map((q, i) => `<button class="at-tick" type="button" data-i="${i}"><span></span></button>`).join("");
    const ticks = Array.from(ticksEl.children);
    const answerOf = (i) => { const c = steps[i + offset].querySelector("input:checked"); return c ? c.value : null; };
    const firstOpen = (from = 0) => { for (let k = 0; k < total; k++) { const i = (from + k) % total; if (answerOf(i) == null) return i; } return -1; };
    let at = 0, byPointer = false, timer = 0;
    const names = { 2: tool.answerLabels.yes, 1: tool.answerLabels.partly, 0: tool.answerLabels.no };
    const paint = () => {
      const qi = at - offset;
      areaEl.textContent = qi < 0 ? C.before : tool.areas[tool.questions[qi].area];
      countEl.innerHTML = qi < 0 ? "" : `<b>${pad2(qi + 1)}</b> / ${pad2(total)}`;
      ticks.forEach((t, i) => {
        const a = answerOf(i);
        t.classList.toggle("is-done", a != null); t.classList.toggle("is-on", i === qi);
        t.setAttribute("aria-label", fill(C.statement, { n: i + 1 }) + ": " + (a == null ? C.unanswered : names[a]));
        if (i === qi) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current");
      });
      back.disabled = at === 0;
      const ready = at === steps.length - 1 && firstOpen() < 0;
      nextLabel.textContent = ready ? C.seeResult : C.next;
      next.classList.toggle("is-ready", ready);
    };
    const show = (i, focus) => {
      at = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach((s, k) => { s.hidden = k !== at; });
      paint();
      if (focus) { const r = steps[at].querySelector("input:checked") || steps[at].querySelector("input"); if (r) r.focus({ preventScroll: true }); }
    };
    const forward = (focus) => {
      if (at < steps.length - 1) return show(at + 1, focus);
      const open = firstOpen();
      if (open >= 0) return show(open + offset, focus);
      sheet.scrollIntoView({ behavior: smooth, block: "start" });
    };
    form.addEventListener("pointerdown", () => { byPointer = true; });
    form.addEventListener("keydown", (e) => {
      byPointer = false;
      if (e.key === "Enter" && e.target.matches && e.target.matches(".at-q input[type=radio]")) { e.preventDefault(); forward(true); }
    });
    steps.forEach((s, k) => {
      s.addEventListener("change", paint);
      // a click or tap on an answer moves on, also when it confirms the answer already chosen
      s.addEventListener("click", (e) => {
        if (!byPointer || !e.target.matches || !e.target.matches('input[type="radio"]')) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (at !== k) return;
          if (k < offset) return show(offset);
          const open = firstOpen(k - offset + 1);
          if (open >= 0) show(open + offset);
        }, reduced ? 0 : 240);
      });
    });
    back.addEventListener("click", (e) => show(at - 1, e.detail === 0));
    next.addEventListener("click", (e) => forward(e.detail === 0));
    ticks.forEach((t, i) => t.addEventListener("click", (e) => show(i + offset, e.detail === 0)));
    show(0);
    return { reset: () => { clearTimeout(timer); show(0); }, paint };
  }

  /* ---------- wire each panel ---------- */
  const views = { viability: viabilityView, plan: planView };
  panels.forEach((panel) => {
    const tool = data.tools.find((t) => t.key === panel.dataset.tool); if (!tool) return;
    tool.answerLabels = data.answers; tool.areaLinks = (data.links || {})[tool.key] || null; tool.talk = panel.querySelector("[data-at-talk]");
    tool.sheet = panel.querySelector("[data-at-sheet]"); tool.context = panel.querySelector("[data-at-context]");
    const form = panel.querySelector("[data-at-form]"), out = panel.querySelector("[data-at-out]"), send = panel.querySelector("[data-at-send]");
    const flag = panel.querySelector("[data-at-flag]"), flagText = flag ? flag.textContent : "", live = panel.querySelector("[data-at-live]");
    const view = tool.kind === "quiz" ? quizView : views[tool.key];
    const steps = tool.kind === "quiz" ? stepper(tool, form, tool.sheet) : null;
    let dirty = false, summary = "", timer = 0;
    const update = () => {
      const unit = unitOf(form);
      if (unit) panel.querySelectorAll("[data-at-unit]").forEach((el) => (el.textContent = unit.getAttribute("data-label")));
      summary = view(tool, form, out) || "";
      if (flag) { flag.textContent = dirty ? flag.getAttribute("data-yours") : flagText; flag.classList.toggle("is-yours", dirty); }
      if (send) send.disabled = !(summary && (dirty || tool.kind === "quiz"));
      if (leadFor === tool.key && summary) setLead(tool, summary);
      if (live) { clearTimeout(timer); timer = setTimeout(() => { live.textContent = out.dataset.head || ""; }, 900); }
      fit();
    };
    form.addEventListener("input", () => { dirty = true; update(); });
    form.addEventListener("change", () => { dirty = true; update(); });
    // "Start again" puts every control back to the value the page was built with
    const reset = panel.querySelector("[data-at-reset]");
    if (reset) reset.addEventListener("click", () => {
      form.querySelectorAll("input, select").forEach((el) => {
        if (el.type === "radio" || el.type === "checkbox") el.checked = el.defaultChecked;
        else if (el.tagName === "SELECT") { const def = Array.from(el.options).findIndex((o) => o.defaultSelected); el.selectedIndex = def < 0 ? 0 : def; }
        else el.value = el.defaultValue;
      });
      dirty = false; if (steps) steps.reset(); update();
    });
    if (send) send.addEventListener("click", () => { if (summary) openLead(tool, summary); });
    update();
  });
  fit();

  fromHash();
}
