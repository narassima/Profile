(function (L) {
'use strict';
const { C, S, O, course, fmt, rs, lp2, range } = L;
/* the piece of ax + by = c that lies inside [0,X] x [0,Y] */
const seg = (a, b, c, X, Y) => { const p = [[0, c / b], [X, (c - a * X) / b], [c / a, 0], [(c - b * Y) / a, Y]].filter(q => q[0] >= -1e-9 && q[0] <= X + 1e-9 && q[1] >= -1e-9 && q[1] <= Y + 1e-9); return p.length > 1 ? [p[0], p.find(q => Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > 1e-6) || p[1]] : []; };
const near = (a, b) => Math.abs(a - b) < 1e-6;
const T = (n, w) => fmt(n, n % 1 ? 1 : 0) + ' ' + w + (near(n, 1) ? '' : 's');

/* transportation: starting methods and the true optimum */
const TS = [100, 140, 80], TD = [70, 90, 100, 60], TC = [[6, 9, 4, 11], [8, 5, 10, 7], [12, 8, 6, 3]];
const tcost = (x, c) => x.reduce((s, r, i) => s + r.reduce((q, v, j) => q + v * c[i][j], 0), 0);
function start(c, how) {
  const s = TS.slice(), d = TD.slice(), x = s.map(() => d.map(() => 0)), put = (i, j) => { const q = Math.min(s[i], d[j]); x[i][j] += q; s[i] -= q; d[j] -= q; };
  if (how === 'nw') { let i = 0, j = 0; while (i < 3 && j < 4) { put(i, j); if (s[i] === 0 && i < 2) i++; else if (d[j] === 0) j++; else i++; } return x; }
  while (L.sum(s) > 0) {
    const I = range(3).filter(i => s[i] > 0), J = range(4).filter(j => d[j] > 0); let b = null;
    if (how === 'lc') I.forEach(i => J.forEach(j => { if (!b || c[i][j] < c[b[0]][b[1]]) b = [i, j]; }));
    else { let g = -1; const gap = a => { a = a.slice().sort((p, q) => p - q); return a.length > 1 ? a[1] - a[0] : a[0]; };
      I.forEach(i => { const v = gap(J.map(j => c[i][j])); if (v > g) { g = v; b = [i, J.reduce((p, q) => c[i][q] < c[i][p] ? q : p)]; } });
      J.forEach(j => { const v = gap(I.map(i => c[i][j])); if (v > g) { g = v; b = [I.reduce((p, q) => c[q][j] < c[p][j] ? q : p), j]; } }); }
    put(b[0], b[1]);
  } return x;
}
function best(c) { /* cancel negative cycles until none is left */
  const x = start(c, 'lc'), n = 7;
  for (let it = 0; it < 300; it++) {
    const E = []; range(3).forEach(i => range(4).forEach(j => { E.push([i, 3 + j, c[i][j], Infinity, i, j, 1]); if (x[i][j] > 0) E.push([3 + j, i, -c[i][j], x[i][j], i, j, -1]); }));
    const d = Array(n).fill(0), p = Array(n).fill(null); let last = -1;
    for (let k = 0; k < n; k++) { last = -1; E.forEach(e => { if (d[e[0]] + e[2] < d[e[1]] - 1e-9) { d[e[1]] = d[e[0]] + e[2]; p[e[1]] = e; last = e[1]; } }); }
    if (last < 0) break; for (let k = 0; k < n; k++) last = p[last][0];
    const cyc = []; let v = last; do { cyc.push(p[v]); v = p[v][0]; } while (v !== last); const q = Math.min(...cyc.map(e => e[3])); cyc.forEach(e => { x[e[4]][e[5]] += e[6] * q; });
  } return x;
}
const cl = v => TC.map((r, i) => r.map((c, j) => i === 0 && j === 2 ? v : c));

/* assignment */
const AM = [[2, 3, 9, 8], [3, 12, 10, 11], [7, 6, 5, 8], [6, 8, 7, 9]], who = ['Asha', 'Bala', 'Chitra', 'Dev'];
const am = v => AM.map((r, i) => r.map((c, j) => i === 0 && j === 0 ? v : c));
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
const abest = m => perms([0, 1, 2, 3]).map(p => [p, p.reduce((s, j, i) => s + m[i][j], 0)]).reduce((a, b) => b[1] < a[1] ? b : a);
function agreedy(m) { const p = [], R = new Set([0, 1, 2, 3]), K = new Set([0, 1, 2, 3]); let t = 0; while (R.size) { let b = null; R.forEach(i => K.forEach(j => { if (!b || m[i][j] < m[b[0]][b[1]]) b = [i, j]; })); p[b[0]] = b[1]; t += m[b[0]][b[1]]; R.delete(b[0]); K.delete(b[1]); } return [p, t]; }

/* road map */
const NP = [[.06, .5], [.28, .16], [.3, .8], [.52, .46], [.74, .14], [.74, .8], [.95, .48]], NL = 'ABCDEFG';
const NE = v => [[0, 1, 7], [0, 2, 5], [1, 2, 9], [1, 3, 4], [2, 3, 6], [1, 4, 11], [3, 4, v], [3, 5, 8], [2, 5, 12], [4, 5, 10], [4, 6, 6], [5, 6, 5]];
function dijkstra(E) { const d = Array(7).fill(Infinity), p = [], done = new Set(); d[0] = 0; while (done.size < 7) { let u = -1; range(7).forEach(i => { if (!done.has(i) && (u < 0 || d[i] < d[u])) u = i; }); done.add(u); E.forEach(([a, b, w], k) => { [[a, b], [b, a]].forEach(([m, n]) => { if (m === u && d[u] + w < d[n]) { d[n] = d[u] + w; p[n] = [u, k]; } }); }); } const use = new Set(), path = [6]; let v = 6; while (v) { use.add(p[v][1]); v = p[v][0]; path.unshift(v); } return { d: d[6], use, path }; }
function kruskal(E) { const r = range(7), f = x => r[x] === x ? x : f(r[x]), use = new Set(); let t = 0; E.map((e, k) => [...e, k]).sort((a, b) => a[2] - b[2]).forEach(([a, b, w, k]) => { if (f(a) !== f(b)) { r[f(a)] = f(b); use.add(k); t += w; } }); return { d: t, use }; }

/* vans */
const vans = (B, P) => { const lp = lp2([[12, 7, B], [1, 1, P]], [90, 55]).best; let b = { z: -1 }; for (let x = 0; 12 * x <= B && x <= P; x++) for (let y = 0; 12 * x + 7 * y <= B && x + y <= P; y++) { const z = 90 * x + 55 * y; if (z > b.z) b = { x, y, z }; } return { lp, b }; };
/* goals */
const goal = (a, b, c) => { let m = null; for (let x = 0; x <= 40; x++) for (let y = 0; 3 * x + 2 * y <= 120; y++) { const pr = 500 * x + 400 * y, fi = x + 2 * y, z = a * Math.max(0, 23000 - pr) / 23000 + b * Math.max(0, fi - 80) / 80 + c * Math.max(0, 25 - x) / 25 - pr * 1e-10; if (!m || z < m.z - 1e-13) m = { x, y, pr, fi, z }; } return m; };
/* decision tree, Rs lakh */
const tree = (p, a, k) => { const L0 = 60 * p - 25 * (1 - p), pos = p * a + (1 - p) * (1 - a), pp = pos ? p * a / pos : 0, pn = pos < 1 ? p * (1 - a) / (1 - pos) : 0, ep = 60 * pp - 25 * (1 - pp), en = 60 * pn - 25 * (1 - pn), gross = pos * Math.max(0, ep) + (1 - pos) * Math.max(0, en); return { L0, pos, pp, pn, ep, en, test: gross - k, gross, base: Math.max(0, L0), perfect: 60 * p }; };
L.x = Object.assign(L.x || {}, { start, best, tcost, cl, abest, agreedy, am, dijkstra, kruskal, NE, vans, goal, tree });

course({ id: 'optimisation', name: 'Optimisation Techniques & Business Models', blurb: 'Turn a business choice into limits and a goal, then find the best answer and see why it is best.', topics: [
{ id: 'lp', t: 'Linear programming', q: 'With limited hours, what mix of products earns the most?', h: [430, 440],
  c: [S('A', 'Carpentry hours a week', 60, 200, 10, 120, 'h'), S('F', 'Finishing hours a week', 40, 140, 10, 80, 'h'), S('p', 'Profit per table', 200, 900, 50, 500, v => rs(v)), S('q', 'Profit per chair', 200, 900, 50, 400, v => rs(v))],
  d(s, g) { const cons = [[3, 2, s.A], [1, 2, s.F]], { v, best: b } = lp2(cons, [s.p, s.q]), P = g.ax({ x: [0, 80], y: [0, 80], xl: 'Tables made', yl: 'Chairs made', t: g.n ? 78 : 56 });
    g.key(6, 16, [['Carpentry limit', C.orange, 'line'], ['Finishing limit', C.green, 'line'], ['Equal-profit line', C.ink, 'dash']]);
    g.poly(v.map(q => [P.X(q[0]), P.Y(q[1])]), { f: C.sky });
    [[cons[0], C.orange], [cons[1], C.green]].forEach(([k, c]) => { const e = seg(k[0], k[1], k[2], 80, 80); if (e.length) P.line(e, { c, w: 2.5 }); });
    const e = seg(s.p, s.q, b.z, 80, 80); if (e.length) P.line(e, { c: C.ink, w: 2, d: '6 5' });
    v.forEach(q => P.dot(q[0], q[1], 5, { f: C.blue })); P.dot(b.x, b.y, 9, { f: C.yellow, s: C.ink });
    g.tag(P.X(b.x) + 8, P.Y(b.y) - 16, `${fmt(b.x, b.x % 1 ? 1 : 0)} tables, ${fmt(b.y, b.y % 1 ? 1 : 0)} chairs`, { a: 'start' });
    const u1 = 3 * b.x + 2 * b.y, u2 = b.x + 2 * b.y, f1 = u1 > s.A - 1e-6, f2 = u2 > s.F - 1e-6;
    return { k: [['Weekly profit', rs(b.z), 'green'], ['Spare carpentry', fmt(s.A - u1, 1) + ' h', f1 ? 'orange' : 'grey'], ['Spare finishing', fmt(s.F - u2, 1) + ' h', f2 ? 'orange' : 'grey'], ['Corners checked', v.length]], say: `Make ${T(b.x, 'table')} and ${T(b.y, 'chair')} for ${rs(b.z)} a week. ${f1 && f2 ? 'Both departments are fully used.' : f1 ? 'Carpentry is the bottleneck; finishing has hours to spare.' : 'Finishing is the bottleneck; carpentry has hours to spare.'}`, }; },
  idea: 'Every limit cuts away some plans. What is left is the shaded region. Slide the equal-profit line outwards and the last place it touches is a corner, so the best plan is always found at a corner.',
  math: 'Maximise 500T + 400C\n3T + 2C \u2264 120 (carpentry)\nT + 2C \u2264 80 (finishing)\nT, C \u2265 0', work: 'Product mix, media plans, diet and feed blends, shift rosters, and crude oil blending all use this model.',
  tr: ['Raise the profit per table from \u20B9500 in steps. At which profit does the plan jump to tables only?', 'At \u20B9600 the equal-profit line is parallel to the carpentry limit, so many plans tie. Above \u20B9600 the best plan is 40 tables and no chairs.'] },
{ id: 'duality', t: 'Duality and shadow prices', q: 'What is one more hour worth to you?', h: [410, 420],
  c: [S('A', 'Carpentry hours you have', 40, 280, 10, 120, 'h'), S('w', 'Price asked for one extra hour', 0, 260, 10, 120, v => rs(v))],
  d(s, g) { const z = A => lp2([[3, 2, A], [1, 2, 80]], [500, 400]).best.z, m = Math.round((z(s.A + 0.01) - z(s.A)) / 0.01), P = g.ax({ x: [0, 300], y: [0, 45000], xl: 'Carpentry hours', yl: 'Best weekly profit', l: 66, yf: v => rs(v / 1000) + 'k' });
    P.line([[0, 0], [80, 16000], [240, 40000], [300, 40000]], { w: 3 }); [80, 240].forEach(a => P.dot(a, z(a), 4.5, { f: C.grey }));
    const y = z(s.A), a = Math.max(0, s.A - 55), b = Math.min(300, s.A + 55); P.line([[a, y - m * (s.A - a)], [b, y + m * (b - s.A)]].map(q => [q[0], Math.min(45000, Math.max(0, q[1]))]), { c: C.orange, w: 3, d: '7 4' }); P.dot(s.A, y, 8, { f: C.yellow, s: C.ink });
    g.tag(Math.max(P.X(s.A), P.x0 + 72), P.Y(y) - 18, 'slope ' + rs(m) + ' an hour'); const buy = s.w < m;
    return { k: [['Best profit', rs(y), 'blue'], ['Shadow price', rs(m) + ' / h', 'orange'], ['Gain on one hour', rs(m - s.w), buy ? 'green' : 'grey'], ['Decision', buy ? 'Buy it' : s.w === m ? 'No difference' : 'Do not buy', buy ? 'green' : 'grey']], say: m === 0 ? 'More carpentry hours add nothing now. Finishing is the only bottleneck, so the shadow price is zero.' : `One more carpentry hour adds ${rs(m)}. ${buy ? 'Paying ' + rs(s.w) + ' for it is a good deal.' : s.w === m ? 'At this price you gain nothing and lose nothing.' : 'At ' + rs(s.w) + ' it costs more than it earns.'}`, }; },
  idea: 'The steepness of this curve is the shadow price: the most you should pay for one more unit of a scarce resource. It falls as the resource becomes less scarce, and it is zero once the resource is no longer the bottleneck.',
  math: 'Primal: max 500T + 400C\nDual: min 120u + 80v\n3u + v \u2265 500, 2u + 2v \u2265 400\nu = 150, v = 50, both give \u20B922,000', work: 'Use it to decide on overtime, subcontracting, renting a machine, or which bottleneck to invest in.',
  tr: ['Finishing stays at 80 hours. How many carpentry hours are worth buying at any price below \u20B9150?', 'Up to 240 hours. From 80 to 240 hours each one adds \u20B9150. Beyond 240 hours the shadow price is zero.'] },
{ id: 'transport', t: 'Transportation problem', q: 'Which plant should serve which market?', h: [400, 420],
  c: [O('m', 'Method', [['nw', 'North-west corner'], ['lc', 'Least cost'], ['vam', 'Vogel (penalty)'], ['opt', 'Best possible']], 'nw'), S('v', 'Cost of Plant 1 to Market C', 2, 14, 1, 4, v => rs(v) + ' a unit')],
  d(s, g) { const c = cl(s.v), x = s.m === 'opt' ? best(c) : start(c, s.m), z = tcost(x, c), b = tcost(best(c), c), l = g.n ? 58 : 100, tp = 52, cw = (g.W - l - (g.n ? 58 : 90)) / 4, ch = (g.H - tp - 62) / 3;
    g.t(6, 20, g.n ? 'Units sent (unit cost in the corner)' : 'Units sent on each lane (cost per unit in the corner)', { z: 13, c: C.mute });
    'ABCD'.split('').forEach((m, j) => { g.t(l + (j + .5) * cw, tp - 9, g.n ? m : 'Market ' + m, { a: 'middle', b: 1 }); g.t(l + (j + .5) * cw, tp + 3 * ch + 22, 'needs ' + TD[j], { a: 'middle', z: 13, c: C.mute }); });
    range(3).forEach(i => { g.t(6, tp + (i + .5) * ch + 5, g.n ? 'Plant ' + (i + 1) : 'Plant ' + (i + 1), { b: 1 }); g.t(g.W - 4, tp + (i + .5) * ch + 5, (g.n ? '' : 'makes ') + TS[i], { a: 'end', z: 13, c: C.mute });
      range(4).forEach(j => { const q = x[i][j]; g.rect(l + j * cw + 2, tp + i * ch + 2, cw - 4, ch - 4, { f: q ? C.sky : '#fff', s: q ? C.blue : C.grid }); g.t(l + (j + 1) * cw - 8, tp + i * ch + 19, '\u20B9' + c[i][j], { a: 'end', z: 12.5, c: C.mute }); if (q) g.t(l + (j + .5) * cw, tp + (i + .5) * ch + 12, q, { a: 'middle', z: 21, b: 1 }); }); });
    if (g.n) g.t(g.W - 4, tp - 9, 'makes', { a: 'end', z: 12.5, c: C.mute });
    return { k: [['Total cost', rs(z), z === b ? 'green' : 'blue'], ['Best possible', rs(b), 'green'], ['Extra paid', rs(z - b), z > b ? 'orange' : 'grey'], ['Lanes used', x.flat().filter(q => q > 0).length]], say: z === b ? `This plan costs ${rs(z)}, and no other plan is cheaper.` : `This starting plan costs ${rs(z)}, which is ${rs(z - b)} (${fmt((z - b) / b * 100)}%) more than the best plan.` }; },
  idea: 'A quick rule gives a plan that works, not the best plan. The north-west corner rule ignores cost completely. Least cost and Vogel look at cost and start much closer, and a final check then moves loads until no swap saves money.',
  math: 'Minimise \u03A3 cost \u00D7 units\nEach plant ships what it makes\nEach market gets what it needs\nLanes used \u2264 plants + markets \u2212 1 = 6', work: 'Used for plant-to-depot allocation, coal and cement movement, relief supplies and milk collection.',
  tr: ['Compare the four methods at the starting costs. Which one is furthest from the best plan?', 'North-west corner costs \u20B92,090, because it never looks at cost. Least cost gives \u20B91,670. Vogel gives \u20B91,590, which here is already the best plan.'] },
{ id: 'assignment', t: 'Assignment problem', q: 'Who should do which job?', h: [390, 400],
  c: [O('m', 'How to choose', [['g', 'Take the fastest pair first'], ['b', 'Lowest total time']], 'g'), S('v', 'Hours Asha needs for Job 1', 1, 12, 1, 2, 'h')],
  d(s, g) { const m = am(s.v), [p, z] = s.m === 'g' ? agreedy(m) : abest(m), b = abest(m)[1], l = g.n ? 62 : 110, tp = 50, cw = (g.W - l - 10) / 4, ch = (g.H - tp - 14) / 4; g.t(6, 20, 'Hours each person needs for each job', { z: 13, c: C.mute });
    range(4).forEach(j => g.t(l + (j + .5) * cw, tp - 9, 'Job ' + (j + 1), { a: 'middle', b: 1 }));
    range(4).forEach(i => { g.t(6, tp + (i + .5) * ch + 5, who[i], { b: 1 }); range(4).forEach(j => { const on = p[i] === j; g.rect(l + j * cw + 2, tp + i * ch + 2, cw - 4, ch - 4, { f: on ? C.blue : '#fff', s: on ? C.blue : C.grid }); g.t(l + (j + .5) * cw, tp + (i + .5) * ch + 7, m[i][j], { a: 'middle', z: 20, b: on, c: on ? '#fff' : C.ink }); }); });
    return { k: [['Total hours', z, z === b ? 'green' : 'orange'], ['Best possible', b, 'green'], ['Hours wasted', z - b, z > b ? 'orange' : 'grey'], ['Ways to assign', '4! = 24', 'grey']], say: z === b ? `Total ${z} hours. No other assignment is faster.` : `Taking the fastest pair first costs ${z} hours. The best plan needs only ${b}.` }; },
  idea: 'The best person for one job may be needed more somewhere else. Picking the fastest pair first feels right, but it leaves poor matches for the end. Judge the whole assignment, not each pair.',
  math: 'Minimise \u03A3 hours \u00D7 x\nEach person gets one job\nEach job gets one person\nx is 0 or 1. The Hungarian method solves it by hand.', work: 'Crews to flights, sales teams to regions, nurses to wards, machines to orders.',
  tr: ['Asha is the fastest at Job 1. Why does the best plan give Job 1 to Bala?', 'Bala needs 10 to 12 hours for anything else, while Asha loses only 1 hour by moving to Job 2. The group saves 6 hours.'] },
{ id: 'network', t: 'Shortest path and spanning tree', q: 'Fastest route, or cheapest way to connect everyone?', h: [400, 400],
  c: [O('m', 'Question', [['s', 'Shortest path A to G'], ['t', 'Connect all towns']], 's'), S('v', 'Length of road D to E', 1, 20, 1, 3, 'km')],
  d(s, g) { const E = NE(s.v), r = s.m === 's' ? dijkstra(E) : kruskal(E), X = i => 14 + NP[i][0] * (g.W - 28), Y = i => 20 + NP[i][1] * (g.H - 40);
    E.forEach(([a, b, w], k) => { const on = r.use.has(k); g.line(X(a), Y(a), X(b), Y(b), { c: on ? C.blue : C.line, w: on ? 6 : 1.8 }); }); E.forEach(([a, b, w], k) => { const on = r.use.has(k), f = .5, x = X(a) + (X(b) - X(a)) * f, y = Y(a) + (Y(b) - Y(a)) * f; g.rect(x - 14, y - 11, 28, 21, { f: '#fff', s: on ? C.blue : C.grid }); g.t(x, y + 5, w, { a: 'middle', z: 13.5, b: on }); });
    range(7).forEach(i => { const e = s.m === 's' && (i === 0 || i === 6); g.circ(X(i), Y(i), 15, { f: e ? C.yellow : '#fff', s: C.ink }); g.t(X(i), Y(i) + 5, NL[i], { a: 'middle', b: 1, z: 15 }); });
    return { k: [[s.m === 's' ? 'Route length' : 'Cable needed', r.d + ' km', 'green'], ['Roads used', r.use.size]], say: s.m === 's' ? `The shortest route is ${r.path.map(i => NL[i]).join(' \u2192 ')}, ${r.d} km.` : `All seven towns are connected with ${r.use.size} roads and ${r.d} km in total.` }; },
  idea: 'These are two different questions on the same map. The shortest path serves one traveller. The spanning tree serves everyone at the lowest total length, and some towns may end up with a long way round.',
  math: 'Dijkstra: settle the nearest town next.\nKruskal: add the shortest road that does not close a loop.\n7 towns need 7 \u2212 1 = 6 roads.', work: 'Path: navigation, delivery, call routing. Tree: laying fibre, water pipes and power lines.',
  tr: ['Raise the D to E road length. At what length does the shortest route change?', 'Above 5 km. At 5 km the two routes tie at 22 km. Beyond that, A \u2192 C \u2192 F \u2192 G is shorter and the D to E road no longer matters.'] },
{ id: 'integer', t: 'Integer programming', q: 'Can you just round the answer?', h: [430, 440],
  c: [S('B', 'Budget', 20, 90, 1, 48, v => rs(v) + ' lakh'), S('P', 'Parking bays', 2, 10, 1, 5, '')],
  d(s, g) { const { lp, b } = vans(s.B, s.P), { v } = lp2([[12, 7, s.B], [1, 1, s.P]], [90, 55]), P = g.ax({ x: [0, 8], y: [0, 10.6], xl: 'Large vans (\u20B912 lakh, 90 orders)', yl: 'Small vans (\u20B97 lakh, 55 orders)', nx: 8, ny: 5, t: 56 }); g.key(6, 16, [['Works', C.blue], ['Decimal answer', C.orange], ['Best whole answer', C.yellow]]);
    g.poly(v.map(q => [P.X(q[0]), P.Y(q[1])]), { f: C.pale, c: C.blue, w: 1.2 }); for (let x = 0; x <= 8; x++) for (let y = 0; y <= 10; y++) { const ok = 12 * x + 7 * y <= s.B && x + y <= s.P; g.circ(P.X(x), P.Y(y), ok ? 4.5 : 2, { f: ok ? C.blue : C.line }); }
    P.dot(b.x, b.y, 10, { f: C.yellow, s: C.ink }); P.dot(lp.x, lp.y, 7, { f: C.orange }); const rx = Math.floor(lp.x + 1e-9), ry = Math.floor(lp.y + 1e-9), rz = 90 * rx + 55 * ry, whole = near(lp.x, Math.round(lp.x)) && near(lp.y, Math.round(lp.y));
    return { k: [['Best whole plan', `${b.x} large, ${b.y} small`, 'green'], ['Orders a day', b.z, 'green'], ['Rounded down', rz, rz < b.z ? 'orange' : 'grey'], ['Decimal answer', fmt(lp.z, 1), 'grey']], say: whole ? 'Here the decimal answer is already whole, so nothing is lost.' : `The decimal answer is ${fmt(lp.x, 1)} large and ${fmt(lp.y, 1)} small vans. Rounding down gives ${rz} orders. The best whole plan gives ${b.z}.` }; },
  idea: 'You cannot buy 2.6 vans. Rounding can break the budget or leave money on the table, and the best whole answer may sit far from the decimal one. Integer programming searches the dots, not the shaded area.',
  math: 'Maximise 90L + 55S\n12L + 7S \u2264 budget\nL + S \u2264 bays\nL, S whole numbers\nDecimal answer \u2265 best whole answer', work: 'Buying machines, opening sites, choosing projects and scheduling crews all need whole or yes-no answers.',
  tr: ['At \u20B948 lakh and 5 bays, how far is the best whole plan from the decimal one?', 'The decimal plan is 2.6 large and 2.4 small. The best whole plan is 4 large and 0 small: 360 orders against 290 from rounding down.'] },
{ id: 'goal', t: 'Goal programming', q: 'What if you cannot meet every target?', h: [360, 380],
  c: [S('a', 'Importance of profit', 0, 5, 1, 2), S('b', 'Importance of no overtime', 0, 5, 1, 2), S('c', 'Importance of the table contract', 0, 5, 1, 2)],
  d(s, g) { const m = goal(s.a, s.b, s.c), it = [['Profit', m.pr / 23000, rs(m.pr), 'goal: at least \u20B923,000', m.pr >= 23000], ['Finishing hours', m.fi / 80, m.fi + ' h', 'goal: at most 80 h', m.fi <= 80], ['Tables', m.x / 25, m.x, 'goal: at least 25', m.x >= 25]], l = 12, w = g.W - 24, X = v => l + Math.min(v, 1.6) / 1.6 * w, rh = (g.H - 34) / 3;
    it.forEach(([n, v, val, go, ok], i) => { const y = 20 + i * rh; g.t(l, y + 14, `${n}: ${val}`, { b: 1, z: 15 }); g.t(g.W - 12, y + 14, go, { a: 'end', z: 13, c: C.mute }); g.rect(l, y + 26, w, 30, { f: C.fog }); g.rect(l, y + 26, X(v) - l, 30, { f: ok ? C.green : C.orange }); g.line(X(1), y + 20, X(1), y + 62, { c: C.ink, w: 2.5 }); g.t(X(1), y + 77, 'goal', { a: 'middle', z: 12.5 }); });
    const miss = it.filter(q => !q[4]).map(q => q[0].toLowerCase()); return { k: [['Tables', m.x], ['Chairs', m.y], ['Goals met', it.length - miss.length + ' of 3', miss.length ? 'orange' : 'green'], ['Carpentry used', 3 * m.x + 2 * m.y + ' of 120 h', 'grey']], say: miss.length ? `This plan misses on ${miss.join(' and ')}. Raise the importance of a goal to protect it.` : 'All three goals are met.' }; },
  idea: 'Real managers have several targets that pull against each other. Goal programming does not demand all of them. It measures each miss, weighs it by importance, and finds the plan with the smallest total regret.',
  math: 'Minimise w\u2081d\u2081 + w\u2082d\u2082 + w\u2083d\u2083\nd = share of the goal missed\n3T + 2C \u2264 120 must always hold', work: 'Budgets with social targets, workforce plans, hospital rosters and sustainability trade-offs.',
  tr: ['Can any setting meet all three goals?', 'No. Within 120 carpentry hours, a profit of \u20B923,000 needs at least 45 chairs. That leaves time for only 10 tables and pushes finishing to 100 hours.'] },
{ id: 'decision', t: 'Decision trees', q: 'Launch now, or pay to find out more?', h: [400, 430],
  c: [S('p', 'Chance the product succeeds', 0.05, 0.95, 0.05, 0.4, v => fmt(v * 100) + '%'), S('a', 'Accuracy of the market test', 0.5, 1, 0.05, 0.85, v => fmt(v * 100) + '%'), S('k', 'Cost of the test', 0, 20, 1, 4, v => rs(v) + ' lakh')],
  d(s, g) { const r = tree(s.p, s.a, s.k), op = [['Launch now', r.L0], ['Test first', r.test], ['Do not launch', 0]], w = op.reduce((a, b) => b[1] > a[1] + 1e-9 ? b : a), y = [g.H * .17, g.H * .55, g.H * .92], sx = 24, bw = g.n ? 112 : 158, bx = g.n ? 62 : 104, f = v => (v < 0 ? '-' : '') + '\u20B9' + fmt(Math.abs(v), 1) + ' L';
    y.forEach((v, i) => { const on = op[i] === w; g.line(sx, g.H * .5, bx, v, { c: on ? C.blue : C.line, w: on ? 5 : 1.8 }); g.box(bx, v - 26, bw, 52, `${op[i][0]}\n${f(op[i][1])}`, { f: on ? C.blue : '#fff', s: on ? C.blue : C.line, c: on ? '#fff' : C.ink, b: 1, z: g.n ? 13 : 14 }); }); g.rect(sx - 11, g.H * .5 - 11, 22, 22, { f: C.yellow, s: C.ink });
    const cx = bx + bw + (g.n ? 14 : 34), ex = g.W - (g.n ? 122 : 262), leaf = (y0, y1, txt, c) => { g.line(cx, y0, ex, y1, { c: C.line }); g.wrap(ex + 6, y1 - 3, g.W - ex - 8, txt, { z: g.n ? 12 : 13, c }); }; const q = v => fmt(v * 100) + '%';
    [[y[0], [[-34, `${q(s.p)} succeeds: +\u20B960 L`, C.green], [22, `${q(1 - s.p)} fails: -\u20B925 L`, C.orange]]], [y[1], [[-44, `${q(r.pos)} good result: ${r.ep > 0 ? 'launch' : 'stop'}, worth ${f(Math.max(0, r.ep))}`, C.ink], [30, `${q(1 - r.pos)} poor result: ${r.en > 0 ? 'launch' : 'stop'}, worth ${f(Math.max(0, r.en))}`, C.ink]]]].forEach(([yy, L2]) => { L2.forEach(([d, t, c]) => leaf(yy, yy + d, t, c)); g.line(bx + bw, yy, cx, yy, { c: C.line }); g.circ(cx, yy, 7, { f: '#fff', s: C.ink }); });
    return { k: [['Best choice', w[0], 'green'], ['Expected value', f(w[1]), 'green'], ['Most to pay for the test', f(r.gross - r.base), 'orange'], ['Perfect information', f(r.perfect - r.base), 'grey']], say: w[0] === 'Test first' ? `Testing first is worth ${f(r.test - r.base)} more than deciding today.` : `${w[0]} is best. The test would be worth paying for only below ${f(r.gross - r.base)}.` }; },
  idea: 'Work from right to left. Average the outcomes at each circle, choose the best at each square. Information has value only if it could change what you do, and that value caps what you should pay for it.',
  math: 'Launch = 60p \u2212 25(1 \u2212 p)\nBayes: P(success | good) = p\u00B7a / P(good)\nValue of test = value with it \u2212 value without it', work: 'Pilot launches, drug trials, soil tests before drilling, credit checks and warranty decisions.',
  tr: ['Set the test accuracy to 50%. What is the test worth, and why?', 'Nothing. A 50% accurate test is a coin toss, so it can never change the decision.'] }
] });
})(typeof window !== 'undefined' ? window.Learn : globalThis.Learn);
