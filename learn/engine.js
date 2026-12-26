/* Topic Abstracts engine: small SVG kit, controls, routing. No libraries. */
(function (root) {
'use strict';
const C = { ink: '#1A1A1A', mute: '#5F6368', grid: '#E3E5E8', line: '#9AA0A6', blue: '#005FB8', sky: '#C9E0F7', pale: '#EEF5FC',
  green: '#188038', mint: '#CEEAD6', orange: '#B45309', peach: '#FBE3CC', yellow: '#F9AB00', cream: '#FEF1CC', grey: '#5F6368', fog: '#F1F3F4', white: '#FFFFFF' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = v => Math.round(v * 10) / 10;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = (v, d = 0) => { const x = Number(v); return (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }); };
const rs = (v, d = 0) => (v < 0 ? '-' : '') + '\u20B9' + fmt(Math.abs(v), d);
const pct = (v, d = 0) => fmt(v * 100, d) + '%';
const tw = (s, z, b) => String(s).length * z * (b ? 0.56 : 0.52);

function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const nrm = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
const cdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
const pdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function inv(p) { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (cdf(m) < p) a = m; else b = m; } return (a + b) / 2; }
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)); };
const range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
function nice(lo, hi, n) { const s = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(s))), m = s / p; const st = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; const o = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-6; v += st) o.push(Math.abs(v) < st * 1e-9 ? 0 : v); return o; }

/* two-variable LP: constraints [a,b,c] mean ax + by <= c, x,y >= 0 */
function lp2(cons, obj) {
  const all = cons.concat([[-1, 0, 0], [0, -1, 0]]), v = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const [a, b, c] = all[i], [d, e, f] = all[j], D = a * e - b * d; if (Math.abs(D) < 1e-9) continue;
    const x = (c * e - b * f) / D, y = (a * f - c * d) / D;
    if (all.every(k => k[0] * x + k[1] * y <= k[2] + 1e-7) && !v.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-7)) v.push([Math.abs(x) < 1e-9 ? 0 : x, Math.abs(y) < 1e-9 ? 0 : y]);
  }
  const cx = mean(v.map(p => p[0])), cy = mean(v.map(p => p[1])); v.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
  let best = null; v.forEach(p => { const z = obj[0] * p[0] + obj[1] * p[1]; if (!best || z > best.z + 1e-9) best = { x: p[0], y: p[1], z }; });
  return { v, best };
}

class G {
  constructor(W, H) { this.W = W; this.H = H; this.n = W < 500; this.o = []; }
  e(t, a, b = '') { let s = '<' + t; for (const k in a) if (a[k] !== undefined && a[k] !== null) s += ' ' + k + '="' + (typeof a[k] === 'number' ? r1(a[k] * 10) / 10 : esc(a[k])) + '"'; this.o.push(s + (b === '' ? '/>' : '>' + b + '</' + t + '>')); return this; }
  line(x1, y1, x2, y2, { c = C.line, w = 1.5, d, ar } = {}) {
    if (ar) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = 6 + w * 1.6; const bx = x2 - ux * h, by = y2 - uy * h;
      this.e('path', { d: `M${r1(x2)} ${r1(y2)}L${r1(bx - uy * h * 0.5)} ${r1(by + ux * h * 0.5)}L${r1(bx + uy * h * 0.5)} ${r1(by - ux * h * 0.5)}Z`, fill: c }); x2 = bx; y2 = by; }
    return this.e('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-dasharray': d }); }
  rect(x, y, w, h, { f = 'none', s, sw = 1, d } = {}) { return this.e('rect', { x, y, width: Math.max(0, w), height: Math.max(0, h), fill: f, stroke: s, 'stroke-width': s ? sw : undefined, 'stroke-dasharray': d }); }
  circ(x, y, r, { f = C.blue, s, sw = 1.5, d } = {}) { return this.e('circle', { cx: x, cy: y, r: Math.max(0, r), fill: f, stroke: s, 'stroke-width': s ? sw : undefined, 'stroke-dasharray': d }); }
  path(p, { c = C.blue, w = 2, f = 'none', d } = {}) { return this.e('path', { d: p, fill: f, stroke: c, 'stroke-width': w, 'stroke-dasharray': d, 'stroke-linejoin': 'round' }); }
  poly(pts, o = {}) { return this.path('M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + (o.open ? '' : 'Z'), { c: 'none', w: 0, ...o }); }
  t(x, y, s, { a = 'start', c = C.ink, z = 14, b } = {}) { return this.e('text', { x, y, 'text-anchor': a, fill: c, 'font-size': z, 'font-weight': b ? 700 : undefined }, esc(s)); }
  lines(s, w, z, b) { const o = []; String(s).split('\n').forEach(par => { let l = ''; par.split(' ').forEach(k => { const n = l ? l + ' ' + k : k; if (l && tw(n, z, b) > w) { o.push(l); l = k; } else l = n; }); o.push(l); }); return o; }
  wrap(x, y, w, s, { z = 13, lh = 1.32, ...o } = {}) { const L = this.lines(s, w, z, o.b); L.forEach((l, i) => this.t(x, y + i * z * lh, l, { z, ...o })); return y + L.length * z * lh; }
  box(x, y, w, h, s, { f = C.pale, s: st = C.blue, sw = 1, c = C.ink, z = 13, b, d } = {}) { this.rect(x, y, w, h, { f, s: st, sw, d }); if (s !== '' && s != null) { const L = this.lines(s, w - 8, z, b), lh = z * 1.24, y0 = y + h / 2 - (L.length - 1) * lh / 2 + z * 0.36; L.forEach((l, i) => this.t(x + w / 2, y0 + i * lh, l, { a: 'middle', c, z, b })); } return this; }
  key(x, y, items, { z = 12.5, gap = 16, max } = {}) { let cx = x; const lim = max || this.W - 6; items.forEach(([l, c, kind]) => { const w = 18 + tw(l, z) + gap; if (cx + w - gap > lim && cx > x) { cx = x; y += z + 7; } if (kind === 'line') this.line(cx, y - 4, cx + 13, y - 4, { c, w: 3 }); else if (kind === 'dash') this.line(cx, y - 4, cx + 13, y - 4, { c, w: 2.5, d: '4 3' }); else this.rect(cx, y - 10, 12, 12, { f: c }); this.t(cx + 18, y, l, { z, c: C.ink }); cx += w; }); return y; }
  ax({ x = [0, 1], y = [0, 1], xl = '', yl = '', xf = v => fmt(v, v % 1 ? 1 : 0), yf = v => fmt(v, v % 1 ? 1 : 0), nx, ny = 5, l = 52, r = 16, t = 30, b = 44, xt, yt, box } = {}) {
    const B = box || { x: 0, y: 0, w: this.W, h: this.H }, x0 = B.x + l, x1 = B.x + B.w - r, y0 = B.y + B.h - b, y1 = B.y + t; nx = nx || (this.n ? 4 : 7);
    const X = v => x0 + (v - x[0]) / (x[1] - x[0]) * (x1 - x0), Y = v => y0 - (v - y[0]) / (y[1] - y[0]) * (y0 - y1), g = this;
    (yt || nice(y[0], y[1], ny)).forEach(v => { g.line(x0, Y(v), x1, Y(v), { c: C.grid, w: 1 }); g.t(x0 - 7, Y(v) + 4, yf(v), { a: 'end', z: 12, c: C.mute }); });
    if (xt !== false) (xt || nice(x[0], x[1], nx)).forEach(v => { g.line(X(v), y0, X(v), y0 + 4, { c: C.line, w: 1 }); g.t(X(v), y0 + 17, xf(v), { a: 'middle', z: 12, c: C.mute }); });
    g.line(x0, y0, x1, y0, { c: C.line, w: 1.2 }); if (xl) g.t((x0 + x1) / 2, y0 + 35, xl, { a: 'middle', z: 13, c: C.ink }); if (yl) g.t(B.x + 4, y1 - 13, yl, { z: 13, c: C.ink });
    return { X, Y, x0, x1, y0, y1, w: x1 - x0, h: y0 - y1, line(p, o = {}) { g.path('M' + p.map(q => r1(X(q[0])) + ' ' + r1(Y(q[1]))).join('L'), { c: C.blue, w: 2.5, ...o }); return this; }, fn(f, o = {}, n = 120, a = x[0], z = x[1]) { return this.line(range(n + 1, i => { const v = a + (z - a) * i / n; return [v, clamp(f(v), y[0], y[1])]; }), o); }, dot(a, z, r = 6, o = {}) { g.circ(X(a), Y(z), r, { s: '#fff', ...o }); return this; }, v(a, o = {}) { g.line(X(a), y0, X(a), y1, { c: C.orange, d: '5 4', ...o }); return this; }, h_(a, o = {}) { g.line(x0, Y(a), x1, Y(a), { c: C.orange, d: '5 4', ...o }); return this; } };
  }
  tag(x, y, s, { f = C.ink, c = '#fff', z = 12.5, a = 'middle' } = {}) { const w = tw(s, z, 1) + 12; let x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x; x0 = clamp(x0, 2, this.W - w - 2); this.rect(x0, y - z - 1, w, z + 9, { f }); return this.t(x0 + w / 2, y + 1.5, s, { a: 'middle', c, z, b: 1 }); }
  svg(cls = '') { return `<svg class="${cls}" viewBox="0 0 ${this.W} ${this.H}" role="img" xmlns="http://www.w3.org/2000/svg" font-family="'Segoe UI Variable Text','Segoe UI',Roboto,Arial,sans-serif">${this.o.join('')}</svg>`; }
}

/* controls */
const S = (k, l, min, max, step, v, u = '') => ({ k, l, min, max, step, v, u, type: 's' });
const O = (k, l, opts, v) => ({ k, l, opts, v: v === undefined ? opts[0][0] : v, type: 'o' });
const N = (k, l, names, v = 0) => ({ k, l, names, v, type: 'n' });
const show = (c, v) => typeof c.u === 'function' ? c.u(v) : fmt(v, (String(c.step).split('.')[1] || '').length) + (c.u ? (c.u[0] === '%' ? '' : ' ') + c.u : '');

const courses = [], byId = {};
const course = c => { courses.push(c); byId[c.id] = c; };
const find = (a, b) => byId[a].topics.find(t => t.id === b);
const topicOf = (c, i) => { const x = c.topics[i]; return typeof x === 'string' ? find(...x.split('/')) : x; };
/* extend: new topics for a course. more: worked example (w), usual mistakes (m) and questions (z) for existing topics.
   modules: groups and order. info: outcomes (can), key words (words) and practice tools (tools). */
const extend = (id, list) => { byId[id].topics.push(...list); };
const more = (id, o) => { for (const k in o) { const t = find(id, k); if (!t) throw new Error('No topic ' + id + '/' + k); Object.assign(t, o[k]); } };
const info = (id, o) => Object.assign(byId[id], o);
const also = (id, o) => Object.entries(o).forEach(([k, v]) => { const t = byId[id].topics.find(x => x.id === k); if (!t) throw new Error('No topic ' + id + '/' + k); t.aka = v; });
const modules = (id, list) => {
  const c = byId[id], old = c.topics, own = k => old.find(x => (typeof x === 'string' ? x : x.id) === k), out = [];
  c.mods = list.map(([n, keys]) => { const from = out.length; keys.forEach(k => { const x = k.includes('/') ? k : own(k); if (!x) throw new Error('No topic ' + id + '/' + k); out.push(x); }); return [n, from, out.length]; });
  const miss = old.filter(x => !out.includes(x)); if (miss.length) throw new Error(id + ' left out: ' + miss.map(x => x.id || x)); c.topics = out;
};
const hash = q => { let h = 7; for (let i = 0; i < q.length; i++) h = (h * 31 + q.charCodeAt(i)) >>> 0; return h; };
const shuffle = (a, seed) => { const R = rng(seed || 1), o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const defaults = t => Object.fromEntries(t.c.map(c => [c.k, c.v]));
const size = (t, narrow) => narrow ? [380, (t.h && t.h[1]) || 400] : [680, (t.h && t.h[0]) || 400];
function draw(t, s, narrow) { const [W, H] = size(t, narrow), g = new G(W, H), out = t.d(s, g) || {}; return { g, k: out.k || [], say: out.say || '' }; }

/* pages */
const $ = q => document.querySelector(q);
let cur = null;
const thumb = t => { const r = draw(t, defaults(t), true); return r.g.svg('mini').replace('role="img"', 'aria-hidden="true" focusable="false"'); };
const mcq = ([q, ok, a, b, why], n, link) => `<div class="mcq" data-mcq><p class="mq"><b>${n}.</b> ${esc(q)}</p><div class="mo">${shuffle([[ok, 1], [a, 0], [b, 0]], hash(q)).map(([x, y]) => `<button type="button" data-a="${y}">${esc(x)}</button>`).join('')}</div><p class="mw" hidden>${esc(why)}${link ? ` <a href="${link}">Open the topic</a>` : ''}</p></div>`;
const seen = () => { const o = [], u = new Set(); courses.forEach(c => c.topics.forEach((x, i) => { const t = topicOf(c, i); if (!u.has(t)) { u.add(t); o.push([c, t]); } })); return o; };
function home() {
  document.title = 'Interactive Topic Abstracts | Dr. Narassima M.S.';
  const all = seen(); cur = null;
  $('#app').innerHTML = `<section class="hero"><h1>One idea per page. Move it and see.</h1><p>${all.length} interactive abstracts across ${courses.length} courses. Each one asks a question, lets you change the numbers, works through an example and checks what you understood.</p>
  <label class="find"><span>Find a topic</span><input type="search" id="find" placeholder="Try: safety stock, queue, carbon" autocomplete="off"></label></section>
  <div id="hits" class="hits" aria-live="polite"></div>
  <div class="tiles" id="ctiles">${courses.map(c => `<a class="tile" href="#/${c.id}"><strong>${esc(c.name)}</strong><span>${esc(c.blurb)}</span><em>${c.topics.length} abstracts</em></a>`).join('')}</div>`;
  const norm = x => ' ' + x.toLowerCase().replace(/[\u2019']/g, '') + ' ' + x.toLowerCase().replace(/[-\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ') + ' ';
  const bag = all.map(([c, t]) => [norm([t.t, t.aka || ''].join(' ')).replace(/[^a-z0-9]+/g, ' '), norm(t.q).replace(/[^a-z0-9]+/g, ' '), norm([t.idea, t.work, t.math, c.name].join(' ')).replace(/[^a-z0-9]+/g, ' ')]);
  $('#find').addEventListener('input', e => { const w = e.target.value.toLowerCase().replace(/[\u2019']/g, '').split(/[^a-z0-9]+/).filter(Boolean);
    const val = (b, x) => b[0].includes(' ' + x) ? 5 : b[1].includes(' ' + x) ? 2 : b[2].includes(' ' + x) ? 1 : 0;
    const hit = w.length ? all.map(([c, t], i) => { const v = w.map(x => val(bag[i], x)); return [v.every(Boolean) ? sum(v) + (bag[i][0].includes(' ' + w.join(' ')) ? 4 : 0) : 0, c, t]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 24) : [];
    $('#hits').innerHTML = !w.length ? '' : hit.length ? hit.map(([, c, t]) => `<a href="#/${c.id}/${t.id}"><strong>${esc(t.t)}</strong><span>${esc(t.q)}</span><em>${esc(c.name)}</em></a>`).join('') : '<p>No topic matches. Try one shorter word.</p>'; $('#ctiles').hidden = !!w.length; });
}
const VIEWS = [['', 'Topics'], ['-formulas', 'Formula sheet'], ['-words', 'Key words'], ['-quiz', 'Course quiz']];
function landing(c, view) {
  cur = null; document.title = `${c.name} | Dr. Narassima M.S.`;
  const ts = c.topics.map((_, i) => topicOf(c, i)), mods = c.mods || [['Topics', 0, ts.length]], at = t => `#/${c.id}/${t.id}`;
  let body = '';
  if (view === '-formulas') body = `<div class="acts"><button type="button" id="print">Print this sheet</button></div>` + mods.map(([n, a, b]) => `<h2 class="mh">${esc(n)}</h2><div class="sheet">${ts.slice(a, b).map(t => `<section class="win"><h3><a href="${at(t)}">${esc(t.t)}</a></h3><p class="math">${esc(t.math)}</p></section>`).join('')}</div>`).join('');
  else if (view === '-words') body = `<dl class="words">${(c.words || []).slice().sort((x, y) => x[0].localeCompare(y[0])).map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;
  else if (view === '-quiz') { const all = []; ts.forEach(t => (t.z || []).forEach(z => all.push([z, at(t)]))); c.round = (c.round || 0) + 1; const pick = shuffle(all, c.round * 97 + all.length).slice(0, 10);
    body = `<p class="score" id="score" aria-live="polite">${pick.length} questions from the ${all.length} in this course. Choose an answer to see why.</p><div class="quiz">${pick.map(([z, l], i) => mcq(z, i + 1, l)).join('')}</div><div class="acts"><button type="button" id="again" class="pri">Give me 10 more</button></div>`; }
  else body = mods.map(([n, a, b], k) => `<h2 class="mh"><b>${k + 1}</b>${esc(n)}</h2><div class="cards">${ts.slice(a, b).map(t => `<a class="card" href="${at(t)}">${thumb(t)}<strong>${esc(t.t)}</strong><span>${esc(t.q)}</span></a>`).join('')}</div>`).join('');
  $('#app').innerHTML = `<section class="hero chero"><p class="crumb"><a href="#/">All courses</a></p><h1>${esc(c.name)}</h1><p>${esc(c.blurb)}</p>
  ${view ? '' : `<div class="cinfo">${c.can ? `<section class="win"><h3>After this course you can</h3><ul>${c.can.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}${(c.tools || []).length ? `<section class="win"><h3>Practise with my web tools</h3><ul>${c.tools.map(([n, u, d]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>: ${esc(d)}</li>`).join('')}</ul></section>` : ''}</div>`}</section>
  <nav class="views" aria-label="${esc(c.name)}">${VIEWS.map(([v, l]) => `<a href="#/${c.id}${v ? '/' + v : ''}" ${v === (view || '') ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>${body}`;
}
function page(c, i) {
  const t = topicOf(c, i), s = defaults(t); cur = { c, i, t, s };
  document.title = `${t.t} | ${c.name} | Dr. Narassima M.S.`;
  const ctl = t.c.map(k => {
    if (k.type === 's') return `<div class="ctl"><label for="c-${k.k}">${esc(k.l)}</label><output id="o-${k.k}">${esc(show(k, k.v))}</output><div class="sl"><button type="button" data-d="-1" data-k="${k.k}" aria-label="Lower ${esc(k.l)}">&#8722;</button><input type="range" id="c-${k.k}" data-k="${k.k}" min="${k.min}" max="${k.max}" step="${k.step}" value="${k.v}"><button type="button" data-d="1" data-k="${k.k}" aria-label="Raise ${esc(k.l)}">+</button></div></div>`;
    const op = k.type === 'n' ? k.names.map((x, j) => [j, x]) : k.opts;
    return `<div class="ctl opt ${k.type === 'n' ? 'steps' : ''}" role="group" aria-label="${esc(k.l)}"><span class="lb">${esc(k.l)}</span>${op.map(([v, l], j) => `<button type="button" data-o="${esc(v)}" data-k="${k.k}" aria-pressed="${v === k.v}">${k.type === 'n' ? `<b>${j + 1}</b>` : ''}${esc(l)}</button>`).join('')}</div>`;
  }).join('');
  $('#app').innerHTML = `<div class="layout">
  <nav class="rail" aria-label="Topics in ${esc(c.name)}"><h2><a href="#/${c.id}">${esc(c.name)}</a></h2><ol>${c.topics.map((_, j) => { const m = (c.mods || []).find(x => x[1] === j); return `${m ? `<li class="mod">${esc(m[0])}</li>` : ''}<li><a href="#/${c.id}/${topicOf(c, j).id}" ${j === i ? 'aria-current="page"' : ''}>${esc(topicOf(c, j).t)}</a></li>`; }).join('')}</ol></nav>
  <article class="abs"><p class="crumb"><a href="#/${c.id}">${esc(c.name)}</a> &middot; ${i + 1} of ${c.topics.length}</p><h1>${esc(t.t)}</h1><p class="q">${esc(t.q)}</p>${t.aka ? `<p class="aka"><b>In textbooks:</b> ${esc(t.aka)}</p>` : ''}
  <div class="work"><section class="win fig"><h3>Watch it move</h3><div id="fig"></div><p id="say" aria-live="polite"></p></section>
  <section class="win side"><h3>Change it</h3><div class="ctls">${ctl}<button type="button" class="reset" id="reset">Reset</button></div><div id="kpi" class="kpis"></div></section></div>
  <div class="three"><section class="win"><h3>The idea</h3><p>${esc(t.idea)}</p></section><section class="win"><h3>The maths</h3><p class="math">${esc(t.math)}</p></section><section class="win"><h3>At work</h3><p>${esc(t.work)}</p></section></div>
  <div class="two">${t.w ? `<section class="win"><h3>${typeof t.w === 'function' ? 'Work it out with your numbers' : 'Worked example, with the opening numbers'}</h3><ol class="wk" id="wk"></ol></section>` : ''}${t.m ? `<section class="win warn"><h3>Where people go wrong</h3><ul>${[].concat(t.m).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}</div>
  <section class="win try"><h3>Check yourself</h3>${(t.z || []).map((z, j) => mcq(z, j + 1)).join('')}<p>${t.z ? `<b>${t.z.length + 1}.</b> ` : ''}${esc(t.tr[0])}</p><details><summary>Show the answer</summary><p>${esc(t.tr[1])}</p></details></section>
  <div class="acts"><button type="button" id="save">Save as picture</button><button type="button" id="copy">Copy link</button><span class="sp"></span>${i > 0 ? `<a href="#/${c.id}/${topicOf(c, i - 1).id}">&#8592; Previous</a>` : ''}${i < c.topics.length - 1 ? `<a class="pri" href="#/${c.id}/${topicOf(c, i + 1).id}">Next: ${esc(topicOf(c, i + 1).t)} &#8594;</a>` : `<a class="pri" href="#/${c.id}/-quiz">Take the course quiz &#8594;</a>`}</div></article></div>`;
  const on = $('.rail [aria-current]'); [on.closest('.rail'), on.closest('ol')].forEach(b => { const r = on.getBoundingClientRect(), q = b.getBoundingClientRect(); b.scrollLeft += r.left - q.left - (q.width - r.width) / 2; b.scrollTop += r.top - q.top - (q.height - r.height) / 2; });
  paint();
}
const isNarrow = () => { const f = $('#fig'); return f && f.clientWidth > 0 ? f.clientWidth < 500 : window.innerWidth < 560; };
function paint() {
  if (!cur) return; const { t, s } = cur, nar = isNarrow(), r = draw(t, s, nar); cur.nar = nar; cur.last = r;
  $('#fig').innerHTML = r.g.svg('chart'); $('#fig svg').setAttribute('aria-label', t.t + '. ' + r.say); $('#say').textContent = r.say;
  if (t.w) $('#wk').innerHTML = (typeof t.w === 'function' ? t.w(s) : t.w).map(x => `<li>${esc(x)}</li>`).join('');
  $('#kpi').innerHTML = r.k.map(([l, v, c]) => `<div class="kpi ${c || 'blue'}"><span>${esc(l)}</span><strong>${esc(v)}</strong></div>`).join('');
}
function set(k, v) {
  const d = cur.t.c.find(x => x.k === k);
  if (d.type === 's') { v = clamp(Math.round((v - d.min) / d.step) * d.step + d.min, d.min, d.max); v = Number(v.toFixed(6)); $('#c-' + k).value = v; $('#o-' + k).textContent = show(d, v); }
  else document.querySelectorAll(`[data-o][data-k="${k}"]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === String(v))));
  cur.s[k] = v; paint();
}
function route() {
  const [, a, b] = (location.hash || '#/').split('/'), c = byId[a]; $('#course-pick').value = c ? a : '';
  if (!c) { home(); return; }
  const i = c.topics.findIndex((_, j) => topicOf(c, j).id === b); if (i < 0) landing(c, VIEWS.some(v => v[0] === b) ? b : ''); else page(c, i);
}
function picture() {
  const { c, t, last } = cur, W = 1200, m = 48, g = new G(W, 10), iw = last.g.W, ih = last.g.H, k = Math.min((W - 2 * m) / iw, 640 / ih); let y = 64;
  g.t(m, y, c.name, { z: 20, c: C.blue, b: 1 }); y += 46; y = g.wrap(m, y, W - 2 * m, t.t, { z: 38, b: 1 }); y = g.wrap(m, y - 4, W - 2 * m, t.q, { z: 23, c: C.mute }); y += 4;
  g.o.push(`<svg x="${(W - iw * k) / 2}" y="${y}" width="${iw * k}" height="${ih * k}" viewBox="0 0 ${iw} ${ih}">${last.g.o.join('')}</svg>`); y += ih * k + 26;
  const n = last.k.length || 1, bw = (W - 2 * m - (n - 1) * 12) / n, col = { blue: C.blue, green: C.green, orange: C.orange, grey: C.grey };
  last.k.forEach(([l, v, tone], i) => { g.rect(m + i * (bw + 12), y, bw, 84, { f: col[tone || 'blue'] }); g.t(m + i * (bw + 12) + 14, y + 28, l, { z: 17, c: '#fff' }); g.t(m + i * (bw + 12) + 14, y + 66, v, { z: 28, c: '#fff', b: 1 }); }); if (last.k.length) y += 122;
  y = g.wrap(m, y, W - 2 * m, last.say, { z: 21, b: 1 }) + 10; y = g.wrap(m, y, W - 2 * m, t.idea, { z: 20 }) + 18; g.line(m, y - 14, W - m, y - 14, { c: C.line, w: 1 }); g.t(m, y + 14, 'Dr. Narassima M.S.  |  narassima.github.io/Profile/learn', { z: 17, c: C.mute }); g.H = Math.ceil(y + 40); g.o.unshift(`<rect width="${W}" height="${g.H}" fill="#fff"/>`);
  return g;
}
function save() {
  const g = picture(), img = new Image(); img.onload = () => { const cv = document.createElement('canvas'); cv.width = g.W * 1.5; cv.height = g.H * 1.5; const x = cv.getContext('2d'); x.scale(1.5, 1.5); x.drawImage(img, 0, 0, g.W, g.H); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = cur.c.id + '-' + cur.t.id + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(g.svg().replace('<svg ', `<svg width="${g.W}" height="${g.H}" `));
}
function start() {
  $('#course-pick').innerHTML = '<option value="">All courses</option>' + courses.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  $('#course-pick').addEventListener('change', e => { location.hash = '#/' + e.target.value; });
  $('#app').addEventListener('input', e => { if (e.target.dataset.k) set(e.target.dataset.k, Number(e.target.value)); });
  $('#app').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
    if (b.dataset.a !== undefined) { const q = b.closest('[data-mcq]'); if (q.dataset.done) return; q.dataset.done = b.dataset.a; q.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === '1') x.className = 'ok'; else if (x === b) x.className = 'no'; }); const w = q.querySelector('.mw'); w.insertAdjacentHTML('afterbegin', b.dataset.a === '1' ? '<b>Right.</b> ' : '<b>Not quite.</b> '); w.hidden = false;
      const sc = $('#score'); if (sc) { const d = document.querySelectorAll('[data-done]'), n = document.querySelectorAll('[data-mcq]').length; sc.textContent = `${[...d].filter(x => x.dataset.done === '1').length} right out of ${d.length} answered. ${n - d.length ? n - d.length + ' to go.' : 'Done.'}`; } return; }
    if (b.id === 'again') { route(); window.scrollTo(0, 0); return; } if (b.id === 'print') { window.print(); return; }
    if (b.dataset.d) { const d = cur.t.c.find(x => x.k === k); set(k, cur.s[k] + d.step * Number(b.dataset.d)); }
    else if (b.dataset.o !== undefined) { const d = cur.t.c.find(x => x.k === k); set(k, d.type === 'n' ? Number(b.dataset.o) : d.opts.find(o => String(o[0]) === b.dataset.o)[0]); }
    else if (b.id === 'reset') cur.t.c.forEach(d => set(d.k, d.v)); else if (b.id === 'save') save();
    else if (b.id === 'copy') { const done = ok => { b.textContent = ok ? 'Link copied' : location.href; setTimeout(() => { b.textContent = 'Copy link'; }, 2500); }; const old = () => { const x = document.createElement('textarea'); x.value = location.href; x.style.cssText = 'position:fixed;opacity:0'; document.body.append(x); x.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; } x.remove(); b.focus(); done(ok); }; navigator.clipboard ? navigator.clipboard.writeText(location.href).then(() => done(true), old) : old(); } });
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); $('#app').focus({ preventScroll: true }); });
  window.addEventListener('resize', () => { if (cur && isNarrow() !== cur.nar) paint(); });
  route(); if (cur) requestAnimationFrame(() => { if (isNarrow() !== cur.nar) paint(); });
}
root.Learn = { C, G, S, O, N, course, extend, more, modules, info, also, shuffle, courses, byId, topicOf, defaults, draw, start, picture, fmt, rs, pct, clamp, rng, nrm, cdf, pdf, inv, sum, mean, sd, range, lp2, tw, nice, cur: () => cur, set };
if (typeof module !== 'undefined') module.exports = root.Learn;
})(typeof window !== 'undefined' ? window : globalThis);
