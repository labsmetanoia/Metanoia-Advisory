// Advisory decision tools: the arithmetic and the scoring, with no page code, so the same functions run in the
// browser and in scripts/check-advisory-tools.mjs. Every result is computed from what the visitor types in; nothing
// here holds market data, a benchmark or a view on any company or security.

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/* ---------- 1. Project viability: net present value, internal rate of return, payback, what has to be true ---------- */

// Cash flows: the whole investment at the start, then `life` operating years that begin after `build` years.
// Operating cash in year k is first-year revenue grown at `growth`, times the cash margin.
export function cashFlows({ investment, revenue, growth = 0, margin, life, build = 0 }) {
  const I = num(investment), R = num(revenue), g = num(growth) / 100, m = num(margin) / 100;
  const n = Math.max(1, Math.round(num(life))), b = Math.max(0, Math.round(num(build)));
  const flows = new Array(b + n + 1).fill(0);
  flows[0] = -I;
  for (let k = 1; k <= n; k++) flows[b + k] = R * Math.pow(1 + g, k - 1) * m;
  return flows;
}

export const npv = (flows, ratePct) => flows.reduce((s, f, t) => s + f / Math.pow(1 + num(ratePct) / 100, t), 0);

// Internal rate of return by bisection; null when the cash flows never change sign or no rate between -99% and 1000% fits.
export function irr(flows) {
  const f = (r) => flows.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0);
  let lo = -0.99, hi = 10, flo = f(lo), fhi = f(hi);
  if (!Number.isFinite(flo) || !Number.isFinite(fhi) || flo * fhi > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2, fm = f(mid);
    if (Math.abs(fm) < 1e-9) return mid * 100;
    if (flo * fm < 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
  }
  return ((lo + hi) / 2) * 100;
}

// Years until the cumulative cash flow turns positive, interpolated inside the year; null if it never does.
export function payback(flows, ratePct = 0) {
  let cum = 0;
  for (let t = 0; t < flows.length; t++) {
    const v = flows[t] / Math.pow(1 + num(ratePct) / 100, t), prev = cum;
    cum += v;
    if (t > 0 && cum >= 0 && prev < 0) return t - 1 + (v > 0 ? -prev / v : 0);
  }
  return null;
}

export function viability(input) {
  const rate = num(input.rate), I = num(input.investment);
  const flows = cashFlows(input);
  const value = npv(flows, rate);
  const pvCash = value + I;                                   // present value of the operating cash alone
  const run = (patch, r = rate) => npv(cashFlows({ ...input, ...patch }), r);
  const R = num(input.revenue), g = num(input.growth), b = Math.max(0, Math.round(num(input.build)));
  // how far each driver can move, on its own, before the net present value reaches zero
  const cashShortfall = pvCash > 0 ? (1 - I / pvCash) * 100 : null;      // operating cash may fall this % short
  const overrun = I > 0 ? (pvCash / I - 1) * 100 : null;                 // investment may run this % over
  let delay = null;                                                      // whole years of delay the case survives
  if (value > 0) { delay = 0; while (delay < 10 && run({ build: b + delay + 1 }) > 0) delay++; }
  const sens = [
    { key: "cash", down: run({ revenue: R * 0.8 }) - value, up: run({ revenue: R * 1.2 }) - value },
    { key: "investment", down: run({ investment: I * 1.2 }) - value, up: run({ investment: I * 0.8 }) - value },
    { key: "rate", down: run({}, rate + 2) - value, up: run({}, Math.max(0, rate - 2)) - value },
    { key: "growth", down: run({ growth: g - 2 }) - value, up: run({ growth: g + 2 }) - value },
    { key: "delay", down: run({ build: b + 1 }) - value, up: 0 },
  ].sort((a, c) => a.down - c.down);
  let cum = 0;
  const cumulative = flows.map((f, t) => (cum += f / Math.pow(1 + rate / 100, t)));
  return { flows, npv: value, irr: irr(flows), payback: payback(flows), discountedPayback: payback(flows, rate), pvCash, cashShortfall, overrun, delay, sens, cumulative };
}

/* ---------- 2 and 4. Diagnostics: yes / partly / no answers scored by area ---------- */

// questions: [{ id, area }]; answers: { id: 2 | 1 | 0 }. Returns totals, a percentage per area and the open items
// (anything not answered "yes"), worst first and otherwise in the order asked.
export function diagnose(questions, answers) {
  const areas = {}; let got = 0, answered = 0;
  const open = [];
  questions.forEach((q, i) => {
    const a = answers[q.id];
    const area = (areas[q.area] ||= { key: q.area, got: 0, max: 0, answered: 0, count: 0 });
    area.count++; area.max += 2;
    if (a === 0 || a === 1 || a === 2) { answered++; got += a; area.got += a; area.answered++; if (a < 2) open.push({ id: q.id, area: q.area, score: a, order: i }); }
  });
  const max = questions.length * 2;
  open.sort((x, y) => x.score - y.score || x.order - y.order);
  const list = Object.values(areas).map((a) => ({ ...a, pct: a.max ? Math.round((a.got / a.max) * 100) : 0 }));
  const pct = max ? Math.round((got / max) * 100) : 0;
  const complete = answered === questions.length;
  const weakest = complete ? [...list].sort((x, y) => x.pct - y.pct)[0] : null;
  return { got, max, pct, answered, total: questions.length, complete, areas: list, open, weakest, band: !complete ? null : pct >= 80 ? "strong" : pct >= 50 ? "gaps" : "early" };
}

/* ---------- 3. Plan gap: does the plan add up to the target? ---------- */

export const CONFIDENCE = { high: 0.8, medium: 0.5, low: 0.2 };   // the tool's own weighting, shown to the visitor

export function planGap({ current, target, years, organic = 0, initiatives = [] }) {
  const C = num(current), T = num(target), n = Math.max(1, Math.round(num(years)));
  const base = C * Math.pow(1 + num(organic) / 100, n);
  const items = initiatives.map((it) => ({ ...it, value: num(it.value), weight: CONFIDENCE[it.confidence] ?? CONFIDENCE.medium }))
    .filter((it) => it.value > 0).map((it) => ({ ...it, weighted: it.value * it.weight }));
  const nominal = items.reduce((s, it) => s + it.value, 0), weighted = items.reduce((s, it) => s + it.weighted, 0);
  const growth = T - C;
  const largest = items.length ? items.reduce((a, c) => (c.value > a.value ? c : a)) : null;
  return {
    requiredCagr: C > 0 && T > 0 ? (Math.pow(T / C, 1 / n) - 1) * 100 : null,
    base, organicGain: base - C, nominal, weighted,
    planNominal: base + nominal, planWeighted: base + weighted,
    gapNominal: T - (base + nominal), gapWeighted: T - (base + weighted),
    coverNominal: growth > 0 ? ((base + nominal - C) / growth) * 100 : null,
    coverWeighted: growth > 0 ? ((base + weighted - C) / growth) * 100 : null,
    largestShare: largest && nominal > 0 ? (largest.value / nominal) * 100 : null, largest, items,
  };
}
