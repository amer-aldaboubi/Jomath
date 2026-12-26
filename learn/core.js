/* The moving-lesson engine, shared by A+ Maths Hub (English) and JOMATH (Arabic). The rules are in rules.js, the lessons in lessons.js.
   A rule: t, short, rule, need (texts [en, ar]); s (start numbers); ctl (sliders); hs (points to drag); fig(s) -> {part: svg}; steps [parts, en, ar, new numbers]; show, live, tip; make (question makers).
   [[…]] in a text marks maths, which always reads from left to right. */
const AR = document.documentElement.lang === 'ar', tr = (p) => (Array.isArray(p) ? p[AR ? 1 : 0] : p);
const INK = '#16235A', RED = '#C81E2B', BLU = '#1D56B0', GRN = '#1C6B46', PUR = '#6A2C91', ORA = '#B4571A', GRY = '#8296B5', D = Math.PI / 180;
const W = 360, H = 320, f = (n) => (Math.round(n * 10) / 10).toString();
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (l) => l[rnd(0, l.length - 1)], nz = (a, b) => { let v; do v = rnd(a, b); while (!v); return v; };
/** a number for reading: short, with a real minus sign */
const n = (v, d = 2) => { const r = Math.round(v * 10 ** d) / 10 ** d; return String(Object.is(r, -0) ? 0 : r).replace('-', '−'); };
const sg = (v) => (v < 0 ? ` − ${n(-v)}` : ` + ${n(v)}`), br = (v) => (v < 0 ? `(${n(v)})` : n(v));
/** mx + c as people write it */
const lin = (m, c, x = 'x') => (m ? (m === 1 ? x : m === -1 ? '−' + x : n(m) + x) + (c ? sg(c) : '') : n(c));
const quad = (b, c) => 'x²' + (b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : n(Math.abs(b))) + 'x' : '') + (c ? sg(c) : '');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mod = (a) => ((a % 360) + 360) % 360, dir = (v, p) => mod(Math.atan2(v[1] - p[1], p[0] - v[0]) / D), at = (v, r, a) => [v[0] + r * Math.cos(a * D), v[1] - r * Math.sin(a * D)];
/* ---- drawing ---- */
const line = (a, b, c = INK, w = 2.4) => `<path class="ln" pathLength="1" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const dash = (a, b, c = GRY, w = 1.8) => `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="5 5"/>`;
const text = (x, y, t, c = INK, z = 14, a = 'middle') => `<text x="${f(x)}" y="${f(y + z * .35)}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const dot = (p, c = INK, r = 4) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}"/>`;
const poly = (l, fill = 'none', c = INK, o = .16, w = 2.4) => `<path d="M${l.map((p) => p.map(f).join(' ')).join('L')}Z" fill="${fill}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const arrow = (a, b, c = INK, w = 2.8) => { const l = dist(a, b) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = [b[0] - u[0] * 11, b[1] - u[1] * 11]; return line(a, l > 14 ? [b[0] - u[0] * 8, b[1] - u[1] * 8] : b, c, w) + `<path d="M${f(b[0])} ${f(b[1])}L${f(q[0] - u[1] * 5.5)} ${f(q[1] + u[0] * 5.5)}L${f(q[0] + u[1] * 5.5)} ${f(q[1] - u[0] * 5.5)}Z" fill="${c}"/>`; };
const mid = (a, b, t, c = INK, k = 14, z = 14) => { const l = dist(a, b) || 1; return text((a[0] + b[0]) / 2 - (b[1] - a[1]) / l * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l * k, t, c, z); };
const right = (v, a, b, c = RED, q = 11) => { const s = dir(v, a), d = mod(dir(v, b) - s) < 180 ? 1 : -1; return `<path d="M${[at(v, q, s), at(v, q * Math.SQRT2, s + 45 * d), at(v, q, s + 90 * d)].map((p) => p.map(f).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="2.2"/>`; };
/** the angle a-v-b (always the one under 180°) with its label */
function ang(v, a, b, t = '', c = RED, r = 22, far = 0, z = 14) {
  let s = dir(v, a), d = mod(dir(v, b) - s); if (d > 180) { s = dir(v, b); d = 360 - d; }
  const p = at(v, r, s), q = at(v, r, s + d), w = String(t).length * z * .3, m = at(v, far || Math.min(64, Math.max(r + 11 + w * .5, (w + 5) / Math.max(.2, Math.sin(Math.min(90, d / 2) * D)))), s + d / 2);
  return `<path d="M${v.map(f).join(' ')}L${p.map(f).join(' ')}A${r} ${r} 0 0 0 ${q.map(f).join(' ')}Z" fill="${c}" fill-opacity=".16"/><path d="M${p.map(f).join(' ')}A${r} ${r} 0 0 0 ${q.map(f).join(' ')}" fill="none" stroke="${c}" stroke-width="2.2"/>` + (t ? text(m[0], m[1], t, c, z) : '');
}
/** a grid with axes. X, Y turn maths into picture places; ux, uy turn them back */
function plane(x0, x1, y0, y1, o = {}) {
  const m = 14, el = x0 >= 0 ? 14 : 0, eb = y0 >= 0 ? 12 : 0, aw = W - 2 * m - el, ah = H - 2 * m - eb, k = Math.min(aw / (x1 - x0), ah / (y1 - y0)), sx = o.free ? aw / (x1 - x0) : k, sy = o.free ? ah / (y1 - y0) : k, ox = (W + el - sx * (x1 - x0)) / 2, oy = (H + eb - sy * (y1 - y0)) / 2;
  const X = (x) => ox + (x - x0) * sx, Y = (y) => H - oy - (y - y0) * sy, P = (x, y) => [X(x), Y(y)], gx = o.gx || 1, gy = o.gy || 1, lx = o.lx || 2, ly = o.ly || 2;
  let g = `<defs><clipPath id="cp"><rect x="${f(X(x0))}" y="${f(Y(y1))}" width="${f(sx * (x1 - x0))}" height="${f(sy * (y1 - y0))}"/></clipPath></defs><rect x="${f(X(x0))}" y="${f(Y(y1))}" width="${f(sx * (x1 - x0))}" height="${f(sy * (y1 - y0))}" fill="#fff"/><path d="`;
  for (let x = Math.ceil(x0 / gx) * gx; x <= x1 + 1e-9; x += gx) g += `M${f(X(x))} ${f(Y(y0))}V${f(Y(y1))}`; for (let y = Math.ceil(y0 / gy) * gy; y <= y1 + 1e-9; y += gy) g += `M${f(X(x0))} ${f(Y(y))}H${f(X(x1))}`;
  const ax = Math.min(Math.max(0, x0), x1), ay = Math.min(Math.max(0, y0), y1);
  g += `" stroke="#D5DFEE" stroke-width="1" fill="none"/><path d="M${f(X(x0))} ${f(Y(ay))}H${f(X(x1))}M${f(X(ax))} ${f(Y(y0))}V${f(Y(y1))}" stroke="${INK}" stroke-width="1.8"/>`;
  if (!o.bare) { for (let x = Math.ceil(x0 / lx) * lx; x <= x1; x += lx) if (x !== ax && x > x0 && x < x1) g += text(X(x), Y(ay) + 11, n(x), '#4C5985', 10.5); for (let y = Math.ceil(y0 / ly) * ly; y <= y1; y += ly) if (y !== ay && y > y0 && y < y1) g += text(X(ax) - 11, Y(y), n(y), '#4C5985', 10.5); g += text(X(x1) - 7, Y(ay) - 10, o.xn ?? 'x', INK, 13) + text(X(ax) + 11, Y(y1) + 8, o.yn ?? 'y', INK, 13); }
  const curve = (fn, c = BLU, w = 2.8, a = x0, b = x1) => { let d = '', on = 0; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160, y = fn(x); if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { on = 0; continue; } d += `${on ? 'L' : 'M'}${f(X(x))} ${f(Y(y))}`; on = 1; } return `<path class="ln" pathLength="1" clip-path="url(#cp)" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; };
  const under = (fn, a, b, c = BLU, o2 = .2) => { let d = `M${f(X(a))} ${f(Y(0))}`; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; d += `L${f(X(x))} ${f(Y(fn(x)))}`; } return `<path clip-path="url(#cp)" d="${d}L${f(X(b))} ${f(Y(0))}Z" fill="${c}" fill-opacity="${o2}"/>`; };
  return { X, Y, P, sx, sy, grid: g, curve, under, ux: (x) => x0 + (x - ox) / sx, uy: (y) => y0 + (H - oy - y) / sy, x0, x1, y0, y1 };
}
const join = (parts, keys) => (parts._ || '') + keys.split(' ').map((k) => parts[k] || '').join('');
const RULES = {}, LESSONS = {};

/* ---- the page ---- */
function startLessons() {
  const U = AR ? { need: 'تحتاج هذا أولًا: ', step: (a, b) => `الخطوة ${a} من ${b}`, back: 'السابق', play: 'تشغيل', pause: 'إيقاف', next: 'التالي', own: 'حرّك بنفسك', keep: 'احفظ القاعدة', drag: 'اسحب النقاط الصفراء، أو حرّك المؤشر.', slide: 'حرّك المؤشر وراقب ما يتغيّر.', go: 'جرّب سؤالًا', check: 'تحقّق', hint: 'تلميح', nw: 'أرقام جديدة', nq: 'السؤال التالي', every: 'كل سؤال بأرقام جديدة.', got: (k) => `إجابات صحيحة في هذه القاعدة: ${k}. كل سؤال بأرقام جديدة.`, first: 'اكتب عددًا أولًا.', ok: 'إجابة صحيحة.', no1: 'ليس بعد. حاول مرة أخرى أو اضغط «تلميح».', no: 'ليس بعد.', show: 'أظهر خطوات الحل', site: 'JOMATH', home: 'اختر درسًا', ans: 'جوابك' }
    : { need: 'You need this first: ', step: (a, b) => `Step ${a} of ${b}`, back: 'Back', play: 'Play', pause: 'Pause', next: 'Next', own: 'Move it yourself', keep: 'Remember this', drag: 'Drag the yellow points or use the slider.', slide: 'Move the slider and watch what changes.', go: 'Try a question', check: 'Check', hint: 'Hint', nw: 'New numbers', nq: 'Next question', every: 'Every question has new numbers.', got: (k) => `${k} correct in this rule. Every question has new numbers.`, first: 'Type a number first.', ok: 'Correct.', no1: 'Not yet. Try again, or tap Hint.', no: 'Not yet.', show: 'Show me the steps', site: 'A+ Maths Hub', home: 'Choose a lesson', ans: 'Your answer' };
  const $ = (q) => document.querySelector(q), KEY = 'learn-done', fig = $('#fig'), body = $('#body'), mt = (s) => String(s).replace(/\[\[(.+?)\]\]/g, '<bdi dir="ltr">$1</bdi>'), t_ = (p) => mt(tr(p));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let done = {}; try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  let L = null, i = 0, mode = 'see', step = 0, st = {}, shown = [], Q = null, last = -1, timer = 0, raf = 0, held = -1;
  const R = () => RULES[L.r[i]], stop = () => { clearInterval(timer); timer = 0; };
  function paint(keys, fresh = [], hs) {
    const parts = R().fig(st); shown = keys;
    fig.innerHTML = (parts._ || '') + Object.keys(parts).filter((k) => keys.includes(k)).map((k) => `<g class="e${fresh.includes(k) ? ' in' : ''}">${parts[k]}</g>`).join('') + (hs && R().hs ? R().hs.map((h, k) => { const p = h.at(st); return `<g class="h" data-h="${k}"><circle cx="${f(p[0])}" cy="${f(p[1])}" r="22" fill="transparent"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="8.5" fill="#F2A900" stroke="${INK}" stroke-width="2.4"/></g>`; }).join('') : '');
  }
  const stateAt = (k) => Object.assign({}, R().s, ...R().steps.slice(0, k + 1).map((x) => x[3] || {}));
  function to(target, keys) {
    cancelAnimationFrame(raf); const from = { ...st }, ch = Object.keys(target).filter((k) => typeof target[k] === 'number' && target[k] !== from[k]), fresh = keys.filter((k) => !shown.includes(k)), stay = keys.filter((k) => shown.includes(k));
    if (!ch.length || calm || document.hidden) { st = { ...target }; paint(keys, calm ? [] : fresh); return; }
    const t0 = performance.now(), ms = 1100, go = (t) => { const u = Math.min(1, (t - t0) / ms), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; st = { ...target }; ch.forEach((k) => { st[k] = from[k] + (target[k] - from[k]) * e; }); if (u < 1) { paint(stay); raf = requestAnimationFrame(go); } else { st = { ...target }; shown = stay; paint(keys, fresh); } }; raf = requestAnimationFrame(go);
  }
  function nav() { const el = $('#ideas'); el.hidden = L.r.length < 2; el.innerHTML = L.r.map((r, k) => `<button type="button" data-i="${k}" aria-current="${k === i}">${k + 1}. ${tr(RULES[r].short)}${done[r] ? ' <i>✓</i>' : ''}</button>`).join(''); const c = el.querySelector('[aria-current=true]'); if (c) el.scrollLeft = c.offsetLeft - el.clientWidth / 2 + c.offsetWidth / 2; }
  const ruleBox = () => `<div class="rule"><small>${U.keep}</small>${t_(R().rule)}</div>`;
  function see(first) {
    const S = R().steps, x = S[step], end = step === S.length - 1; if (first) { st = { ...R().s }; shown = []; } to(stateAt(step), x[0].split(' ')); $('#cap').textContent = '';
    body.innerHTML = `${step === 0 && R().need ? `<p style="color:var(--soft)">${U.need}${t_(R().need)}</p>` : ''}<p class="say">${mt(AR ? x[2] : x[1])}</p>${end ? ruleBox() : ''}<div class="dots">${S.map((_, k) => `<i class="${k <= step ? 'f' : ''}"></i>`).join('')}<span>${U.step(step + 1, S.length)}</span></div><div class="row"><button class="b" type="button" id="prev" ${step ? '' : 'disabled'}>${U.back}</button>${end ? '' : `<button class="b" type="button" id="play">${timer ? U.pause : U.play}</button>`}<button class="b p" type="button" id="next">${end ? U.own : U.next}</button></div>`;
  }
  const live = () => { $('#live').innerHTML = R().live(st).map(([a, b, c]) => `<div style="color:${c || INK}"><span>${t_(a)}</span><b dir="ltr">${tr(b)}</b></div>`).join(''); };
  const keys = () => R().show.split(' ');
  function move() {
    cancelAnimationFrame(raf); st = { ...R().s, ...(R().ms || {}) }; paint(keys(), [], 1); $('#cap').textContent = R().hs ? U.drag : U.slide;
    body.innerHTML = `${(R().ctl || []).map((c) => `<label class="sl"><span>${t_(c.l)}</span><b dir="ltr" id="v-${c.k}"></b><input type="range" data-c="${c.k}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${st[c.k]}"></label>`).join('')}<div class="live" id="live"></div>${ruleBox()}${R().tip ? `<p>${t_(R().tip)}</p>` : ''}<div class="row"><button class="b p" type="button" id="go">${U.go}</button></div>`; vals(); live();
  }
  const vals = () => (R().ctl || []).forEach((c) => { const el = $('#v-' + c.k); if (el) el.textContent = (c.f || n)(st[c.k]); const r = document.querySelector(`[data-c="${c.k}"]`); if (r && document.activeElement !== r) r.value = st[c.k]; });
  function ask() {
    cancelAnimationFrame(raf); const m = R().make, k = last < 0 ? 0 : (last + 1) % m.length; last = k; Q = m[k](); Q.miss = 0; fig.innerHTML = `<g class="e">${Q.d}</g>`; $('#cap').textContent = '';
    body.innerHTML = `<p class="say" style="min-height:0"><b>${t_(Q.q)}</b></p><form id="fm" autocomplete="off"><label for="ans">${tr(Q.lab) || 'x'} =<input id="ans" inputmode="text" aria-label="${U.ans}"></label><button class="b p" style="flex:1 1 120px">${U.check}</button></form><div id="fb"></div><div class="row"><button class="b" type="button" id="hint">${U.hint}</button><button class="b" type="button" id="new">${U.nw}</button></div><p style="color:var(--soft);font-size:.88rem" id="score"></p>`; score();
  }
  const score = () => { const k = done[R().id] || 0; $('#score').textContent = k ? U.got(k) : U.every; };
  const sol = () => `<ol class="st">${Q.st.map(([a, b, m]) => `<li>${mt(AR ? b : a)}<b dir="ltr">${tr(m)}</b></li>`).join('')}</ol>`;
  const num = (s) => { s = s.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g, '-').replace(/٫/g, '.').replace(/[°\s%]|cm²|cm|سم|^[a-z]=/gi, '').replace(',', '.'); const m = s.match(/^(-?[\d.]+)\/(-?[\d.]+)$/); return m ? m[1] / m[2] : /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; };
  function check() {
    const v = num($('#ans').value), fb = $('#fb'); if (isNaN(v)) { fb.innerHTML = `<div class="fb no">${U.first}</div>`; return; }
    if (Math.abs(v - Q.a) <= (Q.tol || .001)) { if (!Q.ok) { Q.ok = 1; if (!Q.seen) { done[R().id] = (done[R().id] || 0) + 1; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch {} nav(); score(); } } fb.innerHTML = `<div class="fb ok"><b>${U.ok}</b> ${sol()}</div>`; $('#hint').hidden = true; $('#new').textContent = U.nq; $('#new').classList.add('p'); return; }
    Q.miss++; const w = (Q.bad || []).find(([b]) => Math.abs(b - v) < .006); fb.innerHTML = `<div class="fb no">${w ? mt(AR ? w[2] : w[1]) : Q.miss === 1 ? U.no1 : U.no}${Q.miss > 1 ? ` <button class="b" type="button" id="sol" style="margin-top:10px;display:block">${U.show}</button>` : ''}</div>`;
  }
  function go(m) { stop(); mode = m; step = 0; if (m === 'try') last = -1; document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.m === m)); $('#name').innerHTML = t_(R().t); m === 'see' ? see(1) : m === 'move' ? move() : ask(); }
  const open = (k) => { i = k; nav(); go('see'); };
  const next = () => { if (step < R().steps.length - 1) { step++; see(); } else go('move'); };
  function play() { if (timer) { stop(); see(); return; } timer = setInterval(() => { if (step >= R().steps.length - 2) stop(); step++; see(); }, 5600); step++; if (step >= R().steps.length - 1) stop(); see(); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) return open(+b.dataset.i); if (b.dataset.m) return go(b.dataset.m);
    const box = (h) => { $('#fb').innerHTML = `<div class="fb no" style="border-color:var(--cover);background:var(--tint)">${h}</div>`; };
    const act = { prev: () => { stop(); step--; see(); }, next: () => { stop(); next(); }, play, go: () => go('try'), new: ask, hint: () => box(t_(Q.h)), sol: () => { Q.seen = 1; box(sol()); }, big: () => { const on = document.documentElement.classList.toggle('big'); $('#big').setAttribute('aria-pressed', on); } }[b.id];
    if (act) { act(); if (['prev', 'next', 'play'].includes(b.id) && mode === 'see') { const x = $('#' + b.id) || $('#next'); x && !x.disabled && x.focus({ preventScroll: true }); } }
  });
  document.addEventListener('submit', (e) => { e.preventDefault(); check(); });
  document.addEventListener('input', (e) => { const k = e.target.dataset.c; if (!k) return; st = { ...st, [k]: +e.target.value }; paint(keys(), [], 1); vals(); live(); });
  document.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; const fw = AR ? 'ArrowLeft' : 'ArrowRight', bk = AR ? 'ArrowRight' : 'ArrowLeft'; if (mode === 'see' && e.key === fw) { stop(); next(); } else if (mode === 'see' && e.key === bk && step) { stop(); step--; see(); } else if (e.key === 'p' || e.key === 'P') $('#big').click(); });
  fig.addEventListener('pointerdown', (e) => { const h = e.target.closest('.h'); if (!h) return; e.preventDefault(); held = +h.dataset.h; try { fig.setPointerCapture(e.pointerId); } catch {} });
  fig.addEventListener('pointermove', (e) => { if (held < 0) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(fig.getScreenCTM().inverse()), s = { ...st }; if (R().hs[held].set(s, p.x, p.y) === false) return; st = s; paint(keys(), [], 1); vals(); live(); });
  ['pointerup', 'pointercancel'].forEach((k) => fig.addEventListener(k, () => { held = -1; }));
  function lesson() { const h = decodeURIComponent(location.hash.slice(1)); L = LESSONS[h] || LESSONS[Object.keys(LESSONS)[0]]; $('h1').textContent = tr(L.t); document.title = tr(L.t) + ' · ' + U.site; const bk = $('#bk'); if (bk) bk.href = AR && LESSONS[h] ? '../#n-' + h : '../'; open(0); }
  addEventListener('hashchange', lesson); lesson();
}
