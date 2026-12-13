// Advisory decision tools: the page code. Reads the visitor's inputs, calls the pure functions in calc.js and draws
// the result. Nothing leaves the browser from this file; the "send this result" form is the site's ordinary form,
// handled by main.js, and this file only fills its two hidden fields when the visitor opens it.
import { viability, diagnose, planGap } from "./calc.js";

const root = document.querySelector("[data-at]");
const dataEl = document.getElementById("at-data");
if (root && dataEl) start(root, JSON.parse(dataEl.textContent));

function start(root, data) {
  const lang = document.documentElement.lang || "en";
  const C = data.common;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- small helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  const fmt = (v, d = 1) => new Intl.NumberFormat(lang, { maximumFractionDigits: d }).format(v);
  const pct = (v, d = 0) => fmt(v, d) + "%";
  const yrs = (n) => fill(Number(fmt(n, 1)) === 1 || n === 1 ? C.year : C.years, { n: fmt(n, 1) });
  const named = (form, name) => form.querySelector(`[name="${name}"]`);
  const moneyOf = (form) => {
    const sel = named(form, "unit"), tpl = sel ? sel.options[sel.selectedIndex].getAttribute("data-short") : "{n}";
    return (v, signed = false) => {
      const a = Math.abs(v), d = a >= 100 ? 0 : a >= 10 ? 1 : 2;
      const body = fill(tpl, { n: fmt(a, d) });
      return (v < 0 && Number(a.toFixed(d)) !== 0 ? "−" : signed && v > 0 ? "+" : "") + body;
    };
  };
  const numOf = (form, name) => { const el = named(form, name); return el && el.value !== "" ? Number(el.value) : NaN; };

  /* ---------- tabs, deep links and the links on the four service cards ---------- */
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll(".at-panel"));
  const keys = panels.map((p) => p.dataset.tool);
  function select(key, opts = {}) {
    if (!keys.includes(key)) return false;
    tabs.forEach((t) => { const on = t.id === "at-tab-" + key; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; if (on && opts.focus) t.focus(); });
    panels.forEach((p) => { p.hidden = p.dataset.tool !== key; });
    if (opts.scroll) root.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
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

  /* ---------- the optional "send this result" form ---------- */
  const lead = root.querySelector("[data-at-lead]");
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
    lead.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    const first = leadForm && !leadForm.hidden ? leadForm.elements.name : lead.querySelector("h4");
    if (first) first.focus({ preventScroll: true });
  };
  if (lead) { const close = lead.querySelector("[data-at-lead-close]"); if (close) close.addEventListener("click", () => { lead.hidden = true; leadFor = null; }); }

  /* ---------- drawing ---------- */
  const kpi = (label, value, note) => `<div class="at-kpi"><dt>${esc(label)}</dt><dd><span class="at-kpi__v">${esc(value)}</span>${note ? `<span class="at-kpi__n">${esc(note)}</span>` : ""}</dd></div>`;
  const list = (items) => `<ul class="at-list">${items.map((t) => `<li>${rich(t)}</li>`).join("")}</ul>`;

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
      return `<div class="at-bridge__row"><p class="at-bridge__label">${esc(r.label)}</p><div class="at-bridge__track"><i class="at-bridge__bar at-bridge__bar--${r.kind}" style="left:${((a / max) * 100).toFixed(2)}%;width:${Math.max(0.6, ((b - a) / max) * 100).toFixed(2)}%"></i></div><p class="at-bridge__val">${esc(r.value)}</p></div>`;
    }).join("")}</div>`;
  }

  /* ---------- 1. Project viability ---------- */
  function viabilityView(tool, form, out) {
    const S = tool.strings, money = moneyOf(form);
    const inp = {}; ["investment", "revenue", "growth", "margin", "life", "build", "rate"].forEach((k) => (inp[k] = numOf(form, k)));
    if (!Object.values(inp).every(Number.isFinite) || inp.investment <= 0 || inp.revenue <= 0 || inp.life < 1 || inp.rate < 0 || inp.build < 0 || inp.growth <= -100) { out.innerHTML = `<p class="at-out__empty">${esc(C.invalid)}</p>`; return ""; }
    inp.life = Math.min(40, Math.round(inp.life)); inp.build = Math.min(10, Math.round(inp.build));
    const v = viability(inp), pass = v.npv > 0;
    const irrText = v.irr == null ? C.notAvailable : pct(v.irr, 1);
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
    out.innerHTML = `<p class="at-out__head at-out__head--${pass ? "pass" : "fail"}">${esc(pass ? S.headPass : S.headFail)}</p>
      <dl class="at-kpis">${kpi(S.kNpv, money(v.npv))}${kpi(S.kIrr, irrText, fill(S.kIrrNote, { rate: fmt(inp.rate, 1) }))}${kpi(S.kPayback, pay, fill(S.kPaybackNote, { n: dpay }))}</dl>
      ${items.length ? `<p class="dc-sub">${esc(S.trueTitle)}</p>${list(items)}` : ""}
      <p class="dc-sub">${esc(S.sensTitle)}</p>${tornado(v.sens, S.sens, money)}<p class="at-note">${esc(S.sensNote)} ${esc(S.reading)}</p>
      <p class="dc-sub">${esc(S.chartTitle)}</p>${lineChart(v.cumulative, S.chartAlt, money, v.discountedPayback)}
      ${figures([C.yearCol, S.chartTitle], v.cumulative.map((c, t) => [String(t), money(c)]), wasOpen)}`;
    wireChart(out, v.cumulative, money);
    out.dataset.head = pass ? S.headPass : S.headFail;
    return fill(S.summary, { investment: money(inp.investment), revenue: money(inp.revenue), growth: fmt(inp.growth, 1), margin: fmt(inp.margin, 1), life: inp.life, build: inp.build, rate: fmt(inp.rate, 1), npv: money(v.npv), irr: irrText, payback: pay });
  }

  /* ---------- 3. Plan and target ---------- */
  function planView(tool, form, out) {
    const S = tool.strings, money = moneyOf(form);
    const current = numOf(form, "current"), target = numOf(form, "target"), years = numOf(form, "years"), organic = numOf(form, "organic");
    if (![current, target, years, organic].every(Number.isFinite) || current <= 0 || target <= 0 || years < 1 || organic <= -100) { out.innerHTML = `<p class="at-out__empty">${esc(C.invalid)}</p>`; return ""; }
    if (target <= current) { out.innerHTML = `<p class="at-out__empty">${esc(C.targetBelow)}</p>`; return ""; }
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
    out.innerHTML = `<p class="at-out__head at-out__head--${state}">${esc(head)}</p>
      <dl class="at-kpis at-kpis--4">${kpi(S.kCagr, pct(p.requiredCagr, 1))}${kpi(S.kPaper, pct(p.coverNominal))}${kpi(S.kWeighted, pct(p.coverWeighted))}${kpi(gap > 0 ? S.kGap : S.kSurplus, money(Math.abs(gap)))}</dl>
      <p class="dc-sub">${esc(S.bridgeTitle)}</p>${bridge(rows, S.bridgeAlt)}
      <p class="dc-sub">${esc(S.notesTitle)}</p>${list(notes)}`;
    out.dataset.head = head;
    const named = p.items.map((i) => `${i.name || S.unnamed} ${money(i.value)} (${i.confidence})`).join("; ") || "-";
    return fill(S.summary, { current: money(current), target: money(target), years: Math.round(years), organic: fmt(organic, 1), initiatives: named, cagr: fmt(p.requiredCagr, 1), paper: fmt(p.coverNominal, 0), weighted: fmt(p.coverWeighted, 0), gap: money(Math.max(0, gap)) });
  }

  /* ---------- 2 and 4. The two diagnostics ---------- */
  function quizView(tool, form, out) {
    const S = tool.strings, answers = {};
    tool.questions.forEach((q) => { const c = form.querySelector(`input[name="${q.id}"]:checked`); if (c) answers[q.id] = Number(c.value); });
    const d = diagnose(tool.questions, answers);
    if (!d.complete) {
      out.innerHTML = `<div class="at-progress"><p class="at-progress__n">${esc(fill(C.progress, { n: d.answered, total: d.total }))}</p><div class="at-progress__bar" aria-hidden="true"><i style="width:${((d.answered / d.total) * 100).toFixed(1)}%"></i></div><p class="at-out__empty">${esc(C.pending)}</p></div>`;
      if (tool.areaLinks) { tool.topic = tool.service; if (tool.talk) tool.talk.href = tool.talk.href.replace(/topic=[^#&]*/, "topic=" + tool.service); }
      out.dataset.head = ""; out.classList.add("is-sticky"); return "";
    }
    const justDone = out.classList.contains("is-sticky");
    out.classList.remove("is-sticky");
    const yes = tool.questions.filter((q) => answers[q.id] === 2).length;
    const area = tool.areas[d.weakest.key];
    // a tool whose areas belong to different services points to the service behind the weakest area
    const link = tool.areaLinks && d.open.length ? tool.areaLinks[d.weakest.key] : null;
    if (tool.areaLinks) { tool.topic = link ? link.key : tool.service; if (tool.talk) tool.talk.href = tool.talk.href.replace(/topic=[^#&]*/, "topic=" + tool.topic); }
    const byId = Object.fromEntries(tool.questions.map((q, i) => [q.id, { ...q, n: i + 1 }]));
    const tag = { 1: "partly", 0: "no" };
    const open = d.open.map((o) => { const q = byId[o.id]; return `<li class="at-open"><p class="at-open__q"><span class="at-open__tag at-open__tag--${tag[o.score]}">${esc(tool.answerLabels[tag[o.score]])}</span>${esc(q.text)}</p><p class="at-open__ask"><span>${esc(S.expect)}</span> ${esc(q.ask)}</p></li>`; }).join("");
    const type = tool.select ? named(form, tool.select.name) : null;
    out.innerHTML = `<div class="at-score at-score--${d.band}"><p class="at-score__n">${d.pct}<span>%</span></p><div><p class="at-out__head">${esc(S.bands[d.band])}</p><p class="at-note">${esc(fill(C.scoreNote, { yes, total: d.total }))}</p></div></div>
      <p class="dc-sub">${esc(S.areasTitle)}</p><div class="at-areas">${d.areas.map((a) => `<div class="at-areas__row${a.key === d.weakest.key && a.pct < 100 ? " is-weak" : ""}"><p>${esc(tool.areas[a.key])}</p><div class="at-areas__bar" aria-hidden="true"><i style="width:${Math.max(2, a.pct)}%"></i></div><p class="at-areas__n">${a.pct}%</p></div>`).join("")}</div>
      ${d.open.length ? `<p class="at-note at-note--strong">${esc(fill(S.weakest, { area }))}</p>${link ? `<p class="at-note at-next">${esc(S.serviceLink)} <a href="${esc(link.url)}">${esc(link.title)}</a></p>` : ""}` : ""}
      <p class="dc-sub">${esc(S.openTitle)}</p>${d.open.length ? `<ol class="at-opens">${open}</ol>` : `<p class="at-note">${esc(S.openNone)}</p>`}
      ${S.order ? `<p class="dc-sub">${esc(S.orderTitle)}</p><p class="at-note">${esc(S.order)}</p>` : ""}
      ${type && S.notes && S.notes[type.value] ? `<p class="at-note at-note--box">${esc(S.notes[type.value])}</p>` : ""}`;
    out.dataset.head = d.pct + "%. " + S.bands[d.band];
    if (justDone) out.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    const openText = d.open.map((o) => `${byId[o.id].n} (${tag[o.score]})`).join(", ") || "-";
    return fill(S.summary, { pct: d.pct, yes, total: d.total, area, open: openText, type: type ? type.options[type.selectedIndex].text : "" });
  }

  /* ---------- wire each panel ---------- */
  const views = { viability: viabilityView, plan: planView };
  panels.forEach((panel) => {
    const tool = data.tools.find((t) => t.key === panel.dataset.tool); if (!tool) return;
    tool.answerLabels = data.answers; tool.areaLinks = (data.links || {})[tool.key] || null; tool.talk = panel.querySelector("[data-at-talk]");
    const form = panel.querySelector("[data-at-form]"), out = panel.querySelector("[data-at-out]"), send = panel.querySelector("[data-at-send]");
    const flag = panel.querySelector("[data-at-flag]"), flagText = flag ? flag.textContent : "", live = panel.querySelector("[data-at-live]");
    const view = tool.kind === "quiz" ? quizView : views[tool.key];
    let dirty = false, summary = "", timer = 0;
    const update = () => {
      const unit = named(form, "unit");
      if (unit) panel.querySelectorAll("[data-at-unit]").forEach((el) => (el.textContent = unit.options[unit.selectedIndex].text));
      summary = view(tool, form, out) || "";
      if (flag) { flag.textContent = dirty ? flag.getAttribute("data-yours") : flagText; flag.classList.toggle("is-yours", dirty); }
      if (send) send.disabled = !(summary && (dirty || tool.kind === "quiz"));
      if (leadFor === tool.key && summary) setLead(tool, summary);
      if (live) { clearTimeout(timer); timer = setTimeout(() => { live.textContent = out.dataset.head || ""; }, 900); }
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
      dirty = false; update();
    });
    if (send) send.addEventListener("click", () => { if (summary) openLead(tool, summary); });
    update();
  });

  fromHash();
}
