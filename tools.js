/* JOMATH tools: calculator, graph, table, answer checking, public counters.
   © 2026 Dr. Amer Al-Daboubi. All rights reserved. */
(() => {
// The maths library loads in the background. If it is needed before it is here, it is fetched on the spot.
const M = () => { if (!window.math) { const x = new XMLHttpRequest(); x.open('GET', 'lib/math-15.3.0.min.js', false); x.send(); if (x.status === 200) (0, eval)(x.responseText); } return window.math; };
const frac3 = v => { const f = M().fraction(v); return { s: Number(f.s), n: Number(f.n), d: Number(f.d) }; };
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } } };
const FUNCS = new Set(['sqrt', 'cbrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'log10', 'ln', 'exp', 'abs', 'Abs', 'nthRoot', 'factorial', 'sec', 'csc', 'cot', 'floor', 'ceil', 'round']);
const CONST = new Set(['pi', 'e', 'E', 'i', 'I', 'Infinity']);

/* ---------- input normalisation (student typing) ---------- */
function norm(s) {
  s = String(s || '').trim();
  s = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  s = s.replace(/٫/g, '.').replace(/[،؛]/g, ',').replace(/\s+(أو|او|or|و)\s+/g, ',');
  s = s.replace(/[×✕·]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-').replace(/π/g, 'pi').replace(/[°%]/g, '')
    
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m, i, t) => { const d = [...m].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c)).map(k => k === 10 ? '-' : k).join(''); return /^\d+$/.test(d) && !/^\s*[\d.]/.test(t.slice(i + m.length)) ? '^' + d : '^(' + d + ')*'.slice(0, /^\s*[\d.]/.test(t.slice(i + m.length)) ? 2 : 1); })
    .replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=')
    .replace(/س/g, 'x').replace(/ص/g, 'y').replace(/\bln\b/g, 'log').replace(/θ/g, 'theta');
  s = s.replace(/√\s*(\d+(\.\d+)?|[a-z])/g, 'sqrt($1)').replace(/√/g, 'sqrt');
  s = s.replace(/([a-zA-Z]+)\s*\(/g, (m, w) => FUNCS.has(w) ? w + '(' : (w.length === 1 ? w + '*(' : w + '('));
  s = s.replace(/\)\s*\(/g, ')*(');
  return s;
}
/* what a student types looks like maths while he types: x^2 is shown as x², sqrt as √, pi as π (norm() reads both) */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻', up1 = d => [...d].map(c => SUP[c === '-' ? 10 : +c]).join('');
function pretty(s, all) {
  return String(s == null ? '' : s).replace(/sqrt/g, '√').replace(/pi(?![a-z])/g, 'π').replace(/\^\(?(-?\d+)\)/g, (m, d) => m[1] === '(' ? up1(d) : m)
    .replace(all ? /\^(-?\d+)/g : /\^([2-9]|-?\d+(?=[^\d]))/g, (m, d) => up1(d));
}
const MATHBOX = 'input[data-gf],input#tF,input#tG,input.ain';
function prettyBox(i) { const v = i.value, p = pretty(v); if (p === v) return; const c = pretty(v.slice(0, i.selectionStart)).length; i.value = p; try { i.setSelectionRange(c, c); } catch (e) { } }
document.addEventListener('input', e => { if (e.target.matches && e.target.matches(MATHBOX)) prettyBox(e.target); }, true);
document.addEventListener('focusout', e => { const i = e.target; if (i.matches && i.matches(MATHBOX)) { const p = pretty(i.value, 1); if (p !== i.value) { i.value = p; i.dispatchEvent(new Event('input', { bubbles: true })); } } });
let lastBox = null;
document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches(MATHBOX)) lastBox = e.target; });
/** A row of signs that a phone keyboard hides. They go where the cursor is. */
const signRow = () => `<div class="sgn" dir="ltr" role="group" aria-label="رموز">${[['x', 'x'], ['²', 'x²'], ['³', 'x³'], ['^', 'xⁿ'], ['√(', '√'], ['/', '÷'], ['(', '('], [')', ')'], ['π', 'π']].map(([v, t]) => `<button type="button" data-sg="${v}">${t}</button>`).join('')}</div>`;
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('[data-sg]')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sg]'); if (!b) return; const zone = b.closest('.tool,.tdock') || document;
  let i = lastBox && lastBox.isConnected && zone.contains(lastBox) ? lastBox : [...zone.querySelectorAll(MATHBOX)].find(x => x.offsetParent); if (!i) return;
  const at = document.activeElement === i || lastBox === i ? i.selectionStart : i.value.length, end = Math.max(at, i.selectionEnd || at), v = b.dataset.sg, power = '²³^'.includes(v) && !/[\w)²³π]$/.test(i.value.slice(0, at)) ? 'x' + v : v;
  i.focus(); i.value = i.value.slice(0, at) + power + i.value.slice(end); i.setSelectionRange(at + power.length, at + power.length); i.dispatchEvent(new Event('input', { bubbles: true }));
});
function topsplit(s) {
  const out = []; let d = 0, cur = '';
  for (const c of s) { if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; if (d === 0 && (c === ',' || c === ';')) { out.push(cur); cur = ''; } else cur += c; }
  out.push(cur); return out.map(x => x.trim()).filter(Boolean);
}
const simpleLhs = l => /^\s*[A-Za-z](_?[A-Za-z0-9]+)?'*\s*(\(\s*[A-Za-z]\s*\))?\s*$/.test(l) || /^\s*(sin|cos|tan)\b[^+\-]*$/.test(l) || /^\s*[A-Z]{1,3}\s*$/.test(l);
function parseItem(raw) {
  const m = raw.match(/^(>=|<=|!=|>|<)$/); if (m) return null;
  const ineq = raw.split(/(>=|<=|!=|>|<)/);
  if (ineq.length === 3) {
    let [l, o, r] = ineq;
    if (!simpleLhs(l) && simpleLhs(r)) { [l, r] = [r, l]; o = { '>=': '<=', '<=': '>=', '>': '<', '<': '>', '!=': '!=' }[o]; }
    return [{ i: o, x: l.trim(), e: r }];
  }
  if (ineq.length === 5) { const [a, o1, x, o2, b] = ineq; const fl = { '<': '>', '<=': '>=' }; return [{ i: fl[o1] || o1, x: x.trim(), e: a }, { i: o2, x: x.trim(), e: b }]; }
  const pm = raw.match(/^\s*([A-Za-z]'*)?\s*\((.*)\)\s*$/);
  if (pm && topsplit(pm[2]).length >= 2) return [{ p: topsplit(pm[2]).map(c => c.split('=').pop()) }];
  const segs = raw.split('=');
  if (segs.length === 1) return [{ e: raw }];
  const last = segs[segs.length - 1].trim();
  if (segs.length === 2 && !simpleLhs(segs[0])) return [{ q: `(${segs[0]})-(${segs[1]})`, e: last }];
  return [{ e: last }];
}
function student(s) { return topsplit(norm(s)).flatMap(parseItem).filter(Boolean); }

/* ---------- evaluation ---------- */
function symbols(expr) {
  const out = new Set();
  try { M().parse(expr).traverse((n, path, parent) => { if (n.isSymbolNode && !(parent && parent.isFunctionNode && parent.fn === n) && !CONST.has(n.name) && !FUNCS.has(n.name)) out.add(n.name); }); } catch (e) { }
  return out;
}
const scopeBase = () => ({ E: Math.E, I: M().complex(0, 1), log: x => M().log(x), Abs: x => M().abs(x), ln: x => M().log(x), sec: x => M().divide(1, M().cos(x)), csc: x => M().divide(1, M().sin(x)), cot: x => M().divide(1, M().tan(x)) });
function ev(expr, sc) { const v = M().evaluate(expr.replace(/\bI\b/g, 'I'), Object.assign(scopeBase(), sc)); return typeof v === 'number' ? M().complex(v, 0) : M().complex(v); }
function decTol(str) { const m = String(str).trim().match(/^-?\d*\.(\d+)$/); return m ? 0.51 * Math.pow(10, -m[1].length) : 0; }
function closeVal(a, b, tol) { const d = M().abs(M().subtract(a, b)); const mag = Math.max(1, M().abs(a)); return d <= Math.max(1e-7 * mag, tol); }
function points(vars) { const pts = []; for (let k = 0; k < 4; k++) { const sc = {}; vars.forEach(v => sc[v] = 0.37 + 1.71 * Math.random() + k * 0.13); pts.push(sc); } return pts; }
function sameExpr(t, s, approx) {
  const vars = new Set([...symbols(t), ...symbols(s)]);
  const tol = Math.max(decTol(t), decTol(s), approx ? 0.006 * Math.abs(+t || 0) : 0);
  try { for (const sc of points(vars)) { if (!closeVal(ev(t, sc), ev(s, sc), tol)) return false; } return true; } catch (e) { return false; }
}
function propEq(t, s) {
  const vars = new Set([...symbols(t), ...symbols(s)]); let r = null;
  try { for (const sc of points(vars)) { const a = ev(t, sc), b = ev(s, sc); if (M().abs(b) < 1e-12) { if (M().abs(a) > 1e-9) return false; continue; } const q = M().divide(a, b); if (r === null) r = q; else if (!closeVal(r, q, 1e-6)) return false; } return r !== null && M().abs(r) > 1e-12; } catch (e) { return false; }
}
function matchOne(t, s) {
  if (t.p) return !!s.p && s.p.length === t.p.length && t.p.every((c, k) => sameExpr(c, s.p[k], false));
  if (t.i) return !!s.i && s.i === t.i && sameExpr(t.e, s.e, false);
  if (t.q) return (s.q && propEq(t.q, s.q)) || false;
  if (t.e !== undefined) return s.e !== undefined && !s.i && sameExpr(t.e, s.e, t.a);
  return false;
}
function check(keys, input) {
  const ss = student(input); if (!ss.length) return { st: 'empty' };
  const used = new Set(); let hit = 0;
  for (const t of keys) { const j = ss.findIndex((s, k) => !used.has(k) && matchOne(t, s)); if (j >= 0) { used.add(j); hit++; } }
  if (hit === keys.length && used.size === ss.length) return { st: 'ok' };
  if (hit) return { st: 'part', hit, n: keys.length };
  return { st: 'no' };
}
function preview(input) {
  try { return topsplit(norm(input)).map(p => M().parse(p.replace(/(>=|<=|!=)/g, m => ({ '>=': '>=', '<=': '<=', '!=': '!=' }[m]))).toTex({ parenthesis: 'auto', implicit: 'hide' })).join(',\\ '); } catch (e) { return null; }
}

/* ---------- counters (public) ---------- */
const NS = 'jomath-amer-aldaboubi';
const CNT = { base: 'https://abacus.jasoncameron.dev' };
// a test copy of the site only reads the counter, so it never adds to the real numbers
const LIVE = /github\.io$/.test(location.hostname);
async function hit(key) { if (!LIVE) return getC(key); try { const r = await fetch(`${CNT.base}/hit/${NS}/${key}`); return (await r.json()).value; } catch (e) { return null; } }
async function getC(key) { try { const r = await fetch(`${CNT.base}/get/${NS}/${key}`); if (!r.ok) return 0; return (await r.json()).value; } catch (e) { return null; } }
const stats = { users: null, solved: null, visits: null, listeners: [] };
function emit() { stats.listeners.forEach(f => f(stats)); document.querySelectorAll('[data-stat]').forEach(el => { const v = stats[el.dataset.stat]; if (v != null) el.textContent = Number(v).toLocaleString('en-US'); const li = el.closest('.cnt li'); if (li) li.hidden = v == null && stats.done; }); }
async function initCounters() {
  let first = !store.get('jm_uid');
  if (first) store.set('jm_uid', Math.random().toString(36).slice(2));
  let ses = false; try { ses = sessionStorage.getItem('jm_ses'); sessionStorage.setItem('jm_ses', 1); } catch (e) { }
  const [u, v, s] = await Promise.all([first ? hit('users') : getC('users'), ses ? getC('visits') : hit('visits'), getC('solved')]);
  stats.users = u; stats.visits = v; stats.solved = s; stats.done = true; emit();
}
function solvedOnce(id) {
  let set; try { set = JSON.parse(store.get('jm_solved') || '[]'); } catch (e) { set = []; }
  if (set.includes(id)) return; set.push(id); store.set('jm_solved', JSON.stringify(set.slice(-5000)));
  stats.solved = (stats.solved || 0) + 1; emit();
  hit('solved').then(v => { if (v != null) { stats.solved = v; emit(); } });
}
const mySolved = () => { try { return JSON.parse(store.get('jm_solved') || '[]').length; } catch (e) { return 0; } };

/* ---------- tool dock ---------- */
const TOOLS = { c: 'آلة حاسبة', g: 'رسم بياني', t: 'جدول' };
const ICON = {
  c: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="5.5" width="8" height="4" rx="1" fill="currentColor"/><circle cx="9" cy="13" r="1.2" fill="currentColor"/><circle cx="12" cy="13" r="1.2" fill="currentColor"/><circle cx="15" cy="13" r="1.2" fill="currentColor"/><circle cx="9" cy="17" r="1.2" fill="currentColor"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/><circle cx="15" cy="17" r="1.2" fill="currentColor"/></svg>',
  g: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M3 21V3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 17c3-9 6-9 8-4s4 4 7-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  t: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9h18M3 14.5h18M10 4v16" stroke="currentColor" stroke-width="2"/></svg>'
};
function chips(tl) { return (tl || '').split('').filter(c => TOOLS[c]).map(c => `<button type="button" class="tchip" data-tool="${c}" title="افتح ${TOOLS[c]}">${ICON[c]}${TOOLS[c]}</button>`).join(''); }

let dock;
function buildDock() {
  if (dock) return dock;
  dock = document.createElement('aside'); dock.className = 'tdock'; dock.hidden = true; dock.setAttribute('aria-label', 'أدوات الحل');
  dock.innerHTML = `<div class="tdh"><div class="ttabs" role="tablist">${Object.entries(TOOLS).map(([k, n]) => `<button type="button" role="tab" data-tab="${k}">${ICON[k]}${n}</button>`).join('')}</div><button type="button" class="tclose" aria-label="إغلاق الأدوات">✕</button></div>
  <div class="tpane tcalc" data-pane="c"></div><div class="tpane" data-pane="g">${graphHTML()}</div><div class="tpane" data-pane="t">${tableHTML()}</div>`;
  document.body.appendChild(dock);
  dock.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openTool(b.dataset.tab));
  $('.tclose', dock).onclick = () => { dock.hidden = true; document.body.classList.remove('tool-open'); };
  wireGraph(); wireTable();
  return dock;
}
function addFab() {
  if (!document.body || document.querySelector('.tfab')) return;
  const fab = document.createElement('button'); fab.type = 'button'; fab.className = 'tfab'; fab.innerHTML = ICON.c + '<span>الأدوات</span>';
  fab.onclick = () => (!dock || dock.hidden) ? openTool(store.get('jm_tool') || 'c') : $('.tclose', dock).click();
  document.body.appendChild(fab);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addFab); else addFab();
// the calculator (calc.js) is loaded the first time it is opened
function openCalc() {
  if (window.APCalcUI) return window.APCalcUI.open(); if (window.APCALC_HOST) return;
  window.APCALC_HOST = dock.querySelector('[data-pane=c]'); const s = document.createElement('script'); s.src = 'calc.js?v=1';
  s.onload = () => window.APCalcUI.open(); s.onerror = () => { window.APCALC_HOST = null; dock.querySelector('[data-pane=c]').innerHTML = '<p style="padding:16px">لم تفتح الآلة الحاسبة. تأكد من الإنترنت واضغط مرة ثانية.</p>'; }; document.head.appendChild(s);
}
function openTool(k) {
  buildDock(); dock.hidden = false; document.body.classList.add('tool-open'); store.set('jm_tool', k);
  dock.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === k)));
  dock.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== k);
  if (k === 'g') setTimeout(drawGraph, 0);
  if (k === 'c') openCalc();
}

/* ---------- used by the table and graph (the calculator itself is calc.js) ---------- */
const C = { deg: true, ans: 0, mem: 0 };
function trigScope() {
  const m = M(), k = C.deg ? Math.PI / 180 : 1;
  const r = v => (Math.abs(v) < 1e-13 ? 0 : v);
  return {
    sin: x => r(Math.sin(x * k)), cos: x => r(Math.cos(x * k)), tan: x => { const c = Math.cos(x * k); if (Math.abs(c) < 1e-13) throw new Error('Math ERROR'); return r(Math.tan(x * k)); },
    asin: x => Math.asin(x) / k, acos: x => Math.acos(x) / k, atan: x => Math.atan(x) / k, ln: x => m.log(x), log10: x => m.log10(x),
    Ans: C.ans, x: C.mem
  };
}
function statOf(s) {
  const vals = [];
  topsplit(norm(s).replace(/\s+/g, ',')).forEach(t => { const [v, f] = t.split(':'); const n = f === undefined ? 1 : +M().evaluate(f); const x = +M().evaluate(v); for (let k = 0; k < n; k++) vals.push(x); });
  if (!vals.length) throw new Error();
  const a = [...vals].sort((x, y) => x - y), n = a.length, sum = a.reduce((p, x) => p + x, 0), mean = sum / n;
  const med = arr => arr.length % 2 ? arr[(arr.length - 1) / 2] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2;
  const lo = a.slice(0, Math.floor(n / 2)), hi = a.slice(Math.ceil(n / 2));
  const ss = a.reduce((p, x) => p + (x - mean) ** 2, 0);
  const cnt = {}; a.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const mx = Math.max(...Object.values(cnt)); const mode = mx > 1 ? Object.keys(cnt).filter(k => cnt[k] === mx).join('، ') : 'لا يوجد';
  const r = x => String(+x.toPrecision(8));
  const rows = [['n العدد', n], ['Σx المجموع', r(sum)], ['x̄ الوسط الحسابي', r(mean)], ['الوسيط', r(med(a))], ['المنوال', mode], ['المدى', r(a[n - 1] - a[0])], ['Q₁ الربيع الأدنى', n > 1 ? r(med(lo)) : '-'], ['Q₃ الربيع الأعلى', n > 1 ? r(med(hi)) : '-'], ['σ الانحراف المعياري (مجتمع)', r(Math.sqrt(ss / n))], ['s الانحراف المعياري (عيّنة)', n > 1 ? r(Math.sqrt(ss / (n - 1))) : '-'], ['σ² التباين', r(ss / n)]];
  return `<table class="cst">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>`;
}

/* ---------- graph ---------- */
const GCOL = ['#2457d6', '#d9283f', '#16a05d', '#c88a06', '#7b3fe4'];
const G = { cx: 0, cy: 0, sc: 40, fns: [], pts: [], drag: null, mouse: null };
function graphHTML() {
  return `<div class="gfns" id="gFns"></div>${signRow()}
  <div class="grow"><button type="button" class="btn" id="gAdd">+ اقتران</button><button type="button" class="btn" id="gIn">تكبير +</button><button type="button" class="btn" id="gOut">تصغير −</button><button type="button" class="btn" id="gHome">الأصل</button></div>
  <div class="gwrap"><canvas id="gCv" aria-label="لوحة الرسم البياني"></canvas><div class="gtip" id="gTip" dir="ltr"></div></div>
  <p class="ghint">اكتب الاقتران مثل <code>y=x²-4x+3</code> أو <code>sin(x)</code> أو مستقيمًا رأسيًا <code>x=2</code>، أو نقاطًا <code>(1,2), (3,-1)</code>. اسحب لتحريك المستوى، واستخدم عجلة الفأرة أو إصبعين للتكبير. تظهر نقاط التقاطع مع المحورين وبين المنحنيات عند لمسها.</p>`;
}
function fnRow(v, k) { return `<div class="gfn"><i style="background:${GCOL[k % GCOL.length]}"></i><input dir="ltr" type="text" value="${esc(pretty(v, 1))}" data-gf="${k}" placeholder="y = …" aria-label="الاقتران ${k + 1}" autocomplete="off" spellcheck="false"><button type="button" data-gx="${k}" aria-label="حذف">✕</button></div>`; }
function wireGraph() {
  const box = $('#gFns', dock);
  let rows = JSON.parse(store.get('jm_gfns') || '["y=x^2-2x-3",""]');
  const redraw = () => { box.innerHTML = rows.map(fnRow).join(''); box.querySelectorAll('[data-gf]').forEach(i => i.oninput = () => { rows[+i.dataset.gf] = i.value; store.set('jm_gfns', JSON.stringify(rows)); compileFns(rows); drawGraph(); }); box.querySelectorAll('[data-gx]').forEach(b => b.onclick = () => { rows.splice(+b.dataset.gx, 1); if (!rows.length) rows.push(''); store.set('jm_gfns', JSON.stringify(rows)); redraw(); compileFns(rows); drawGraph(); }); };
  G.setRows = r => { rows = r; store.set('jm_gfns', JSON.stringify(rows)); redraw(); compileFns(rows); drawGraph(); };
  G.rows = () => rows;
  redraw(); compileFns(rows);
  $('#gAdd', dock).onclick = () => { if (rows.length < 5) { rows.push(''); redraw(); box.querySelectorAll('input')[rows.length - 1].focus(); } };
  $('#gIn', dock).onclick = () => { G.sc *= 1.4; drawGraph(); };
  $('#gOut', dock).onclick = () => { G.sc /= 1.4; drawGraph(); };
  $('#gHome', dock).onclick = () => { G.cx = 0; G.cy = 0; G.sc = 40; drawGraph(); };
  const cv = $('#gCv', dock);
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const ptrs = new Map(); let pinch = null;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, pos(e)); if (ptrs.size === 1) G.drag = { p: pos(e), cx: G.cx, cy: G.cy }; else { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), sc: G.sc }; G.drag = null; } });
  cv.addEventListener('pointermove', e => {
    const p = pos(e);
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, p);
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; G.sc = Math.min(4000, Math.max(2, pinch.sc * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); drawGraph(); return; }
    if (G.drag) { G.cx = G.drag.cx - (p[0] - G.drag.p[0]) / G.sc; G.cy = G.drag.cy + (p[1] - G.drag.p[1]) / G.sc; drawGraph(); return; }
    G.mouse = p; drawGraph();
  });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) G.drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { G.mouse = null; drawGraph(); });
  cv.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e), W = cv.clientWidth, H = cv.clientHeight; const wx = G.cx + (p[0] - W / 2) / G.sc, wy = G.cy - (p[1] - H / 2) / G.sc; G.sc = Math.min(4000, Math.max(2, G.sc * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); G.cx = wx - (p[0] - W / 2) / G.sc; G.cy = wy + (p[1] - H / 2) / G.sc; drawGraph(); }, { passive: false });
  window.addEventListener('resize', () => { if (!dock.hidden) drawGraph(); });
}
function compileFns(rows) {
  G.fns = []; G.pts = [];
  rows.forEach((r, k) => {
    const s = norm(r); if (!s) return;
    const col = GCOL[k % GCOL.length];
    if (/^\s*\(/.test(s) && /\)\s*$/.test(s)) { topsplit(s).forEach(p => { const m = p.match(/^\(\s*([^,]+),([^)]+)\)$/); if (m) try { G.pts.push({ x: +M().evaluate(m[1]), y: +M().evaluate(m[2]), col }); } catch (e) { } }); return; }
    const vx = s.match(/^\s*x\s*=\s*(.+)$/); if (vx) { try { G.fns.push({ vx: +M().evaluate(vx[1]), col }); } catch (e) { } return; }
    const rhs = s.replace(/^\s*(y|f\s*\(\s*x\s*\)|[a-z]\s*\(\s*x\s*\))\s*=\s*/, '');
    try { const c = M().compile(rhs); G.fns.push({ f: x => { try { const v = c.evaluate(Object.assign(trigScopeRad(), { x })); return typeof v === 'number' ? v : (v && v.isComplex && Math.abs(v.im) < 1e-9 ? v.re : NaN); } catch (e) { return NaN; } }, col }); } catch (e) { }
  });
}
function trigScopeRad() { return { ln: x => M().log(x), log10: x => M().log10(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x) }; }
function niceStep(sc) { const raw = 80 / sc, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 2 ? 1 : m < 5 ? 2 : 5) * p; }
function drawGraph() {
  if (!dock || dock.hidden) return;
  const cv = $('#gCv', dock); const W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
  const dpr = window.devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.clearRect(0, 0, W, H);
  const X = x => W / 2 + (x - G.cx) * G.sc, Y = y => H / 2 - (y - G.cy) * G.sc;
  const x0 = G.cx - W / 2 / G.sc, x1 = G.cx + W / 2 / G.sc, y0 = G.cy - H / 2 / G.sc, y1 = G.cy + H / 2 / G.sc;
  const st = niceStep(G.sc); g.lineWidth = 1; g.font = '11px system-ui'; g.fillStyle = '#6b7280';
  for (let x = Math.ceil(x0 / st) * st; x <= x1; x += st) { g.strokeStyle = Math.abs(x) < st / 2 ? '#0e1a3c' : '#e5e9f2'; g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); if (Math.abs(x) > st / 2) g.fillText(+x.toPrecision(6), X(x) + 2, Math.min(H - 4, Math.max(12, Y(0) + 12))); }
  for (let y = Math.ceil(y0 / st) * st; y <= y1; y += st) { g.strokeStyle = Math.abs(y) < st / 2 ? '#0e1a3c' : '#e5e9f2'; g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); if (Math.abs(y) > st / 2) g.fillText(+y.toPrecision(6), Math.min(W - 30, Math.max(2, X(0) + 3)), Y(y) - 2); }
  g.lineWidth = 2.4;
  for (const F of G.fns) {
    g.strokeStyle = F.col; g.beginPath();
    if (F.vx !== undefined) { g.moveTo(X(F.vx), 0); g.lineTo(X(F.vx), H); g.stroke(); continue; }
    let pen = false, py = null;
    for (let px = 0; px <= W; px += 1) { const x = x0 + px / G.sc, y = F.f(x); if (!isFinite(y) || (py !== null && Math.abs(Y(y) - py) > H * 2)) { pen = false; py = null; continue; } const sy = Y(y); if (sy < -5 * H || sy > 6 * H) { pen = false; py = null; continue; } if (!pen) { g.moveTo(px, sy); pen = true; } else g.lineTo(px, sy); py = sy; }
    g.stroke();
  }
  for (const P of G.pts) { g.fillStyle = P.col; g.beginPath(); g.arc(X(P.x), Y(P.y), 4.5, 0, 7); g.fill(); }
  // special points: roots, y-intercepts, intersections
  const sp = [];
  const scan = (h, tag) => { let px = x0, pv = h(x0); const n = 600; for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, v = h(x); if (isFinite(pv) && isFinite(v) && pv * v <= 0 && Math.abs(pv - v) < (y1 - y0)) { let a = px, b = x, fa = pv; for (let it = 0; it < 60; it++) { const m = (a + b) / 2, fm = h(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } sp.push({ x: (a + b) / 2, tag }); } px = x; pv = v; } };
  G.fns.filter(F => F.f).forEach((F, k, arr) => { scan(F.f, F); const y = F.f(0); if (isFinite(y)) sp.push({ x: 0, y, tag: F }); arr.slice(k + 1).forEach(H => scan(x => F.f(x) - H.f(x), F)); });
  sp.forEach(s => { if (s.y === undefined) s.y = s.tag.f(s.x); });
  g.fillStyle = '#0e1a3c'; sp.filter(s => isFinite(s.y)).forEach(s => { g.beginPath(); g.arc(X(s.x), Y(s.y), 3.2, 0, 7); g.fill(); });
  const tip = $('#gTip', dock); tip.hidden = true;
  if (G.mouse) {
    const [mx, my] = G.mouse; const near = [...sp, ...G.pts].filter(s => isFinite(s.y)).find(s => Math.hypot(X(s.x) - mx, Y(s.y) - my) < 12);
    let label = null, at = null;
    if (near) { label = `(${r4(near.x)}, ${r4(near.y)})`; at = [X(near.x), Y(near.y)]; }
    else { const x = x0 + mx / G.sc; for (const F of G.fns) { if (!F.f) continue; const y = F.f(x); if (isFinite(y) && Math.abs(Y(y) - my) < 14) { label = `(${r4(x)}, ${r4(y)})`; at = [mx, Y(y)]; g.fillStyle = F.col; g.beginPath(); g.arc(mx, Y(y), 4, 0, 7); g.fill(); break; } } }
    if (label) { tip.hidden = false; tip.textContent = label; tip.style.left = Math.min(W - 120, at[0] + 8) + 'px'; tip.style.top = Math.max(0, at[1] - 30) + 'px'; }
  }
}
const r4 = v => { const r = Math.round(v * 1e4) / 1e4; return Object.is(r, -0) ? 0 : r; };

/* ---------- table ---------- */
function tableHTML() {
  return `<div class="cmode" role="tablist"><button type="button" data-tm="f" aria-selected="true">جدول قيم اقتران</button><button type="button" data-tm="d">جدول بيانات</button></div>
  <div data-tp="f"><div class="trow"><label>f(x) =<input dir="ltr" id="tF" type="text" value="x²-2x-3" autocomplete="off" spellcheck="false"></label></div>
    <div class="trow"><label>g(x) =<input dir="ltr" id="tG" type="text" placeholder="اختياري" autocomplete="off" spellcheck="false"></label></div>
    <div class="trow three"><label>البداية<input dir="ltr" id="tA" type="text" value="-3"></label><label>النهاية<input dir="ltr" id="tB" type="text" value="5"></label><label>الخطوة<input dir="ltr" id="tS" type="text" value="1"></label></div>
    <div class="grow"><button type="button" class="btn pri" id="tGo">أنشئ الجدول</button><button type="button" class="btn" id="tPlot">ارسمه بيانيًا</button></div>
    <div class="tout" id="tOut"></div></div>
  <div data-tp="d" hidden><p class="ghint">اكتب القيم في الجدول. يُحسب المجموع، ويمكن نقل الأزواج المرتّبة إلى الرسم البياني، أو حساب الإحصاءات للتكرارات.</p>
    <div class="tout"><table class="dtab" id="dTab" dir="ltr"></table></div>
    <div class="grow"><button type="button" class="btn" id="dAdd">+ عمود</button><button type="button" class="btn" id="dDel">− عمود</button><button type="button" class="btn" id="dPlot">ارسم النقاط</button><button type="button" class="btn" id="dStat">إحصاءات (القيمة والتكرار)</button></div>
    <div class="tout" id="dOut"></div></div>`;
}
function wireTable() {
  dock.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { dock.querySelectorAll('[data-tm]').forEach(x => x.setAttribute('aria-selected', String(x === b))); dock.querySelectorAll('[data-tp]').forEach(p => p.hidden = p.dataset.tp !== b.dataset.tm); });
  const make = () => {
    const out = $('#tOut', dock);
    try {
      const fs = ['#tF', '#tG'].map(id => $(id, dock).value.trim()).filter(Boolean).map(s => M().compile(norm(s).replace(/^\s*(y|[a-z]\s*\(\s*x\s*\))\s*=\s*/, '')));
      const a = +M().evaluate(norm($('#tA', dock).value)), b = +M().evaluate(norm($('#tB', dock).value)), s = +M().evaluate(norm($('#tS', dock).value));
      if (!(s > 0) || (b - a) / s > 200) throw new Error('step');
      let rows = '';
      for (let k = 0; a + k * s <= b + 1e-9; k++) { const x = +(a + k * s).toPrecision(12); rows += `<tr><td>${x}</td>${fs.map(f => { let v; try { v = f.evaluate(Object.assign(trigScope(), { x })); v = typeof v === 'number' ? (isFinite(v) ? +v.toPrecision(8) : 'ERROR') : M().format(v, { precision: 8 }); } catch (e) { v = 'ERROR'; } return `<td>${v}</td>`; }).join('')}</tr>`; }
      out.innerHTML = `<table class="vt" dir="ltr"><thead><tr><th>x</th><th>f(x)</th>${fs.length > 1 ? '<th>g(x)</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>`;
    } catch (e) { out.innerHTML = '<p class="ghint">تحقّق من الاقتران والبداية والنهاية والخطوة (حتى 200 صف).</p>'; }
  };
  $('#tGo', dock).onclick = make; make();
  $('#tPlot', dock).onclick = () => { const r = ['y=' + $('#tF', dock).value]; if ($('#tG', dock).value.trim()) r.push('y=' + $('#tG', dock).value); G.setRows(r); openTool('g'); };
  let cols = 5; const tab = $('#dTab', dock);
  const vals = () => [...tab.querySelectorAll('tr')].map(tr => [...tr.querySelectorAll('input')].map(i => i.value.trim()));
  const build = (keep) => { const v = keep || vals(); tab.innerHTML = ['x', 'y / التكرار'].map((h, r) => `<tr><th>${h}</th>${Array.from({ length: cols }, (_, c) => `<td><input type="text" inputmode="decimal" value="${esc((v[r] || [])[c] || '')}" aria-label="${h} ${c + 1}"></td>`).join('')}<td class="sum" data-sum="${r}"></td></tr>`).join(''); tab.querySelectorAll('input').forEach(i => i.oninput = sums); sums(); };
  const sums = () => { vals().forEach((row, r) => { const s = row.filter(Boolean).reduce((a, x) => { try { return a + +M().evaluate(norm(x)); } catch (e) { return a; } }, 0); $(`[data-sum="${r}"]`, tab).textContent = 'Σ = ' + +s.toPrecision(10); }); };
  build([[], []]);
  $('#dAdd', dock).onclick = () => { if (cols < 20) { cols++; build(); } };
  $('#dDel', dock).onclick = () => { if (cols > 2) { cols--; build(vals().map(r => r.slice(0, cols))); } };
  $('#dPlot', dock).onclick = () => { const [xs, ys] = vals(); const pts = xs.map((x, k) => x && ys[k] ? `(${x},${ys[k]})` : '').filter(Boolean); if (pts.length) { G.setRows([pts.join(', '), ...G.rows().filter(r => r && !/^\s*\(/.test(r))].slice(0, 5)); openTool('g'); } };
  $('#dStat', dock).onclick = () => { const [xs, fs] = vals(); const s = xs.map((x, k) => x ? `${x}:${fs[k] || 1}` : '').filter(Boolean).join(','); try { $('#dOut', dock).innerHTML = statOf(s); } catch (e) { $('#dOut', dock).innerHTML = '<p class="ghint">أدخل القيم أولًا.</p>'; } };
}

window.JMT = { emit, check, pretty, preview, chips, openTool, norm, initCounters, solvedOnce, mySolved, stats, ICON, TOOLS };
})();
