// JOMATH pages: choose a class, the class book, daily training, dictionary, ready check, rules, cards, worksheets.
// Uses the helpers that index.html puts in window.JM. Progress is kept in S.prog under keys that start with "_",
// so it is saved on the device and in the student's account together with the marks.
(() => {
'use strict';
const JM = window.JM, { S, $, store, esc, rich, tex, cleanQ, stepsHTML, G_, lessonsOf, findLesson, loadNotes, lessonStats, saveProg, setNav, setGC, norm, searchIdx, toast, lessonHead, GSHORT, TN, LVN, LVX } = JM;
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const app = $('#app'), SITE = 'https://amer-aldaboubi.github.io/Jomath/';
const HEX = { '7': '#0a7580', '8': '#bf4f0a', '9': '#6a34c9', '10': '#12824b', '11': '#1a66bf', '12': '#b71f34', '12B': '#8a5e00' };
const LONG = { '7': 'السابع', '8': 'الثامن', '9': 'التاسع', '10': 'العاشر', '11': 'الحادي عشر', '12': 'التوجيهي، أكاديمي', '12B': 'التوجيهي، أعمال' };
const COVER = { ...LONG, '12': 'أكاديمي', '12B': 'أعمال' };
const bare = s => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '');
const P = k => S.prog[k] || (S.prog[k] = {});
const DAY = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
const count = (n, w) => { const r = n % 100; return n === 1 ? w[0] : n === 2 ? w[1] : `${n} ${r >= 3 && r <= 10 ? w[2] : r >= 11 ? w[3] : w[4]}`; };
const Q_ = ['سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا', 'سؤال'], L_ = ['درس واحد', 'درسان', 'دروس', 'درسًا', 'درس'], M_ = ['علامة', 'علامتان', 'علامات', 'علامة', 'علامة'];
const ICON = { map: 'M9 9h6v6H9zM3 4h5v3.500H3zM16 4h5v3.500h-5zM3 16.500h5V20H3zM16 16.500h5V20h-5zM8 6.500l2 2.500M16 6.500L14 9M8 17.500l2-2.500M16 17.500L14 15', game: 'M7 7h10a5 5 0 0 1 5 5.500l-.5 3a2.500 2.500 0 0 1-4.500 1L15.500 15h-7L7 16.500a2.500 2.500 0 0 1-4.500-1L2 12.500A5 5 0 0 1 7 7ZM8 9.500v4M6 11.500h4M15.500 10.500h.01M17.500 12.500h.01', left: 'M15 5l-7 7 7 7', ready: 'M5 12.500l4.500 4.500L19 7', rules: 'M5 4h14v16H5zM8.500 9h7M8.500 13h7M8.500 17h4', cards: 'M8 7h12v13H8zM4 16V4h12', sheet: 'M6 3h8.500L19 7.500V21H6zM9.500 12h6M9.500 16h6', speak: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11' };
const ico = k => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg>`;

/* ---------- data ---------- */
let DICT = null, READY = null;
async function loadDict() { if (!DICT) { try { DICT = await (await fetch('dict.json?v=1')).json(); } catch (e) { DICT = { w: [], d: {} }; } } return DICT; }
async function loadReady() { if (!READY) { try { READY = await (await fetch('ready.json?v=1')).json(); } catch (e) { READY = {}; } } return READY; }
function unitOf(id) {
  const m = String(id).match(/^(7|8|9|10|11|12B|12)-(t[12])-(\d+)$/); if (!m) return null;
  const G = S.data.grades.find(g => g.id === m[1]), T = G && G.terms.find(t => t.t === m[2]), U = T && T.units.find(u => String(u.u) === m[3]);
  return U ? { id, G, T, U, ls: U.l.map(L => ({ key: `${id}-${L.n}`, G, T, U, L })) } : null;
}
const uid = x => `${x.G.id}-${x.T.t}-${x.U.u}`;
const lastOf = G => { const all = lessonsOf(G), k = P('_last')[G.id]; return all.find(x => x.key === k) || all[0]; };
JM.opened = f => { const a = P('_last'), b = P('_seen'), was = a[f.G.id] === f.key && b[f.key]; a[f.G.id] = f.key; b[f.key] = 1; if (!was) saveProg(); };
// 0 not started, 1 started, 2 mastered
function state(x) {
  const s = lessonStats(x.key, x.L), d = P('_d' + x.G.id); let ok = 0, seen = P('_seen')[x.key];
  for (let i = 0; i < 6; i++) { const a = d[`${x.key}:${i}`]; if (a) { seen = 1; if (a[0] === 1) ok++; } }
  return ok >= 4 || (s.done >= Math.min(8, s.total) && s.score >= .75) ? 2 : seen || s.done ? 1 : 0;
}
const unitSay = u => { const v = u.ls.map(state), done = v.filter(x => x === 2).length; return done ? `أتقنت ${done} من ${v.length}` : v.some(x => x) ? 'بدأت' : count(v.length, L_); };
const lessonSay = x => { const v = state(x); return v === 2 ? '<small class="ok2">✓ أتقنته</small>' : v === 1 ? '<small class="on2">بدأت</small>' : `<small>${count(x.L.q.length, Q_)}</small>`; };
const quiet = () => document.body.classList.add('notools');
const tidy = T => T.replace(/\s+/g, ' ').trim();
const title = (t, back, backName, extra) => `<div><a class="back" href="#${back}">${backName}</a><h1 class="t0">${t}</h1>${extra || ''}</div>`;

/* ---------- the strip that offers the app: on phones, until the app is installed or the strip is closed ---------- */
function appBar() {
  const A = window.APPMODE, o = $('.appbar'); if (o) o.remove();
  if (!A || A.inApp || A.done || !(A.ios || A.android) || store.get('jm_app') === 'x') return;
  app.insertAdjacentHTML('afterbegin', '<aside class="appbar" aria-label="تطبيق JOMATH"><img src="icon-192.png" width="46" height="46" alt=""><div><b>تطبيق JOMATH</b><span>أيقونة على شاشتك</span></div><a class="btn pri" href="install.html">ثبّت التطبيق</a><button type="button" class="ic" aria-label="أغلق">✕</button></aside>');
  $('.appbar a').onclick = e => { if (A.install()) e.preventDefault(); };
  $('.appbar button').onclick = () => { store.set('jm_app', 'x'); $('.appbar').remove(); };
}
document.addEventListener('appmode', () => { if ($('.appbar') && APPMODE.done) $('.appbar').remove(); });

/* ---------- the counter: real numbers only (tools.js) ---------- */
const counter = () => `<ul class="cnt" aria-label="عدّاد الموقع"><li><b data-stat="visits">…</b><span>زيارة</span></li><li><b data-stat="solved">…</b><span>سؤال محلول</span></li><li><b>${S.data.grades.flatMap(lessonsOf).reduce((a, x) => a + x.L.q.length, 0).toLocaleString('en-US')}</b><span>سؤال متاح</span></li></ul>`;
const showCount = () => { if (window.JMT) JMT.emit(); };

/* ---------- first page: which class ---------- */
// a new student has no class yet, so links that need one bring him back to the covers
const ASK = 'اختر صفك أولًا، ثم نفتح لك دروسه وأسئلته.';
const askGrade = () => { const p = $('#sayg'); p.textContent = ASK; p.classList.add('ask'); scrollTo(0, 0); $('.covers a').focus({ preventScroll: true }); };
function viewGrades(ask) {
  ask = ask === true;
  quiet(); setNav('home'); setGC(null);
  const all = S.data.grades.flatMap(lessonsOf), nq = all.reduce((a, x) => a + x.L.q.length, 0);
  const cov = S.data.grades.map(G => `<a class="cov${G.id === '11' ? ' long' : ''}" href="#g-${G.id}" style="--c:${HEX[G.id]}" aria-label="${GSHORT[G.id]}"><span class="net"></span><span class="lb"><b>${G.id.replace('B', '')}</b></span><span class="nm">${COVER[G.id]}</span></a>`).join('')
    + `<a class="cov" href="#sheets" style="--c:#33415f" aria-label="للمعلم: أوراق العمل"><span class="net"></span><span class="lb">${ico('sheet')}</span><span class="nm">للمعلم</span></a>`;
  const row = (h, a, b) => `<li><a href="#${h}"><b>${a}</b><i></i><span>${b}</span></a></li>`;
  app.innerHTML = `<div class="wrapx first"><section class="pick"><div><h1 class="t0">في أي صف أنت؟</h1><p class="say" id="sayg" role="status">${ask ? ASK : `${count(all.length, L_)} و${count(nq, Q_)} من كتب المنهاج الأردني. اختر دفترك لتبدأ.`}</p></div><div class="covers">${cov}</div>${counter()}<p class="soon">الصفوف من الأول إلى السادس: قريبًا.</p></section>
    <div class="side1"><section class="sq" style="display:flex;flex-direction:column;gap:12px"><div><h2 class="t1">هكذا نشرح</h2><p class="say" style="font-size:15px">الصف السابع، العدد النسبي</p></div><p class="t2">${rich('اكتب $0.45$ على صورة كسر.')}</p>
      <ol class="steps">${[['منزلتان بعد الفاصلة، فالمقام 100.', '0.45=\\frac{45}{100}'], ['اقسم البسط والمقام على 5.', '\\frac{45}{100}=\\frac{9}{20}']].map(([r, m], i) => `<li><i>${i + 1}</i><div><p>${r}</p><div class="mth hw" data-t="${m}"></div></div></li>`).join('')}</ol>
      <div class="rowx" style="border-top:1.5px dashed var(--muted);padding-top:12px;margin:0"><p class="t2">${rich('جرّب أنت: $0.6$')}</p><button type="button" class="big hwb" id="try1">أظهر الجواب</button><div class="hw" id="try2" hidden style="font-size:1.4em" data-t="0.6=\\frac{6}{10}=\\frac{3}{5}"></div></div></section>
      <section class="with"><h2 class="t1">وأنت تحل</h2><ul>${[['القلم', 'اكتب حلك بيدك على الشاشة'], ['لوحة الرموز', 'اكتب الكسر والجذر بسهولة'], ['الآلة الحاسبة', 'تعطيك الجواب كسرًا أو جذرًا']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></section></div>
    <section class="all"><h2 class="t1">ماذا في الموقع؟</h2><ul class="idx">${row('g-' + S.grade, 'الشرح والأمثلة', count(all.length, L_))}${row('g-' + S.grade, 'أسئلة الكتاب', count(nq, Q_))}<li><a href="play/"><b>ألعاب الدروس</b><i></i><span>${all.length} لعبة</span></a></li>${row('daily', 'تدريب اليوم', '5 أسئلة كل يوم')}${row('dict', 'القاموس', 'عربي وإنجليزي')}${row('sheets', 'أوراق عمل للطباعة', 'لكل درس')}${row('min', 'الأسئلة الوزارية للتوجيهي', '2023 إلى 2026')}<li class="getapp"><a href="install.html"><b>التطبيق على موبايلك</b><i></i><span>ثبّته في دقيقة</span></a></li></ul></section></div>`;
  if (!store.get('jm_grade')) app.querySelectorAll('.idx a[href^="#g-"]').forEach(a => a.onclick = e => { e.preventDefault(); askGrade(); });
  appBar(); showCount(); tex(app); $('#try1').onclick = () => { $('#try1').hidden = true; $('#try2').hidden = false; };
}

// book questions he did not get right: they come back on a set day
function again(G) {
  const w = JM.review.of(G.id), n = Math.min(10, w.due.length); if (!n && !w.next) return '';
  return `<section class="o2"><h2 class="t1">حاول مرة ثانية</h2><p class="say">${n ? `${count(n, Q_)} من الكتاب لم ${n === 1 ? 'تحله' : n === 2 ? 'تحلهما' : 'تحلها'} حلًا صحيحًا من قبل.${w.due.length > n ? ` وبعدها ${count(w.due.length - n, Q_)}.` : ''}` : `لا شيء اليوم. يعود إليك ${count(w.next.n, Q_)} ${JMRV.day(w.next.d)}.`}</p>${n ? '<div class="rowx"><button type="button" class="big" id="rvgo">ابدأ</button></div>' : ''}</section>`;
}
/* ---------- the book of one class ---------- */
function viewGrade(gid) {
  quiet(); const G = G_(gid); S.grade = G.id; store.set('jm_grade', G.id); setNav('home'); setGC(G.id);
  const last = lastOf(G), pick = S.tm = S.tm || {}, T = G.terms.find(t => t.t === (pick[G.id] || last.T.t)) || G.terms[0]; S.term = T.t;
  const open = S.ou = S.ou || {}, ok = G.id + T.t; if (open[ok] === undefined) open[ok] = last.T.t === T.t ? last.U.u : T.units[0].u;
  const t = P('_t' + G.id), today = t.d === DAY() ? t : null, done = today ? today.s.filter(id => today.m[id] !== undefined).length : 0;
  const box = (v, i) => `<span class="${v === 1 ? 'v1' : v === .5 ? 'v5' : v === 0 ? 'v0' : ''}">${i + 1}</span>`;
  const row = (h, a, b) => `<li><a href="#${h}"><b>${a}</b><i></i><span>${b}</span></a></li>`;
  const units = T.units.map(U => {
    const u = unitOf(`${G.id}-${T.t}-${U.u}`), o = open[ok] === U.u, r = P('_r')[u.id];
    return `<div class="un"><button type="button" data-u="${U.u}" aria-expanded="${o}"><span class="uno">الوحدة <b>${U.u}</b></span><span class="unm">${esc(bare(U.t))}</span><span class="uc">${unitSay(u)}</span></button>
      <div class="ub"${o ? '' : ' hidden'}><div class="ut4"><a href="#ready-${u.id}">${ico('ready')}<span>جاهز للوحدة؟<small>${r ? `${r[0]} من 5` : '5 أسئلة سهلة'}</small></span></a><a href="#rules-${u.id}">${ico('rules')}<span>ورقة القوانين<small>صفحة للمراجعة</small></span></a><a href="#map-${u.id}">${ico('map')}<span>خريطة ذهنية<small>الوحدة في صفحة</small></span></a><a href="#cards-${u.id}">${ico('cards')}<span>بطاقات<small>كلمات وقوانين</small></span></a><a href="#wu-${u.id}">${ico('sheet')}<span>ورقة عمل<small>من كل الوحدة</small></span></a></div>
      <ul>${u.ls.map(x => `<li class="l3"><a href="#n-${x.key}"><span class="nm">${x.L.n}. ${esc(bare(x.L.t))}</span>${lessonSay(x)}</a><span class="go3">${[['n', 'تعلّم'], ['q', 'تدرّب'], ['t', 'اختبر']].map(([h, t]) => `<a href="#${h}-${x.key}" aria-label="${t}: ${esc(bare(x.L.t))}">${t}</a>`).join('')}</span></li>`).join('')}</ul></div></div>`;
  }).join('');
  app.innerHTML = `<div class="bk"><span class="net"></span><div class="in"><div class="tp"><div class="lab"><div><span>المادة</span><b>الرياضيات</b><span>الصف</span><b>${LONG[G.id]}</b><span>الاسم</span><b>${esc(S.user ? S.user.displayName || '' : '')}</b></div></div><a class="wb" href="#grades">غيّر الصف</a></div>
      <div class="tm2" role="group" aria-label="الفصل">${G.terms.map(x => `<button type="button" data-tm="${x.t}" aria-pressed="${x.t === T.t}">${TN[x.t]}</button>`).join('')}</div></div></div>
    <div class="wrapx two book"><div class="c1">
      <section class="o1"><h2 class="t1">أكمل من هنا</h2><a class="go ib" href="#n-${last.key}"><span class="no">${last.L.n}</span><span class="tx1"><b>${esc(bare(last.L.t))}</b><span>الوحدة ${last.U.u}: ${esc(bare(last.U.t))}</span></span>${ico('left').replace('<svg', '<svg style="width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.600;stroke-linecap:round;stroke-linejoin:round"')}</a></section>
      <section class="o2"><h2 class="t1">تدريب اليوم</h2><p class="say">${done === 5 ? 'أنهيت أسئلة اليوم. نلتقي غدًا.' : '5 أسئلة: من درسك، ومما أخطأت فيه، ومن وحدة سابقة.'}</p><div class="rowx"><div class="five" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => box(today && today.m[today.s[i]], i)).join('')}</div><a class="big${done === 5 ? ' line' : ''}" href="#daily">${done === 0 ? 'ابدأ' : done < 5 ? 'أكمل' : 'نتيجتك'}</a></div></section>
      ${again(G)}
      <section id="wod" class="o4"></section>
      <section class="o5"><h2 class="t1">أدوات</h2><ul class="idx"><li><a href="play/#g${G.id}"><b>ألعاب الدروس</b><i></i><span>لعبة لكل درس</span></a></li>${G.id === '12' ? row('min', 'الأسئلة الوزارية', '2023 إلى 2026') : ''}${row('sheets', 'أوراق العمل', 'لكل درس ووحدة')}${row('test', 'اختبار تبنيه بنفسك', 'اختر الدروس والمستوى')}${row('progress', 'أين أنا الآن؟', 'أضعف دروسك أولًا')}</ul></section>
    </div><div class="c2"><section><h2 class="t1">الفهرس</h2><div class="units">${units}</div></section>${counter()}</div></div>`;
  appBar(); showCount();
  const ra = $('#rvgo'); if (ra) ra.onclick = () => JM.review.start(G.id);
  $$('[data-tm]').forEach(b => b.onclick = () => { pick[G.id] = b.dataset.tm; viewGrade(G.id); });
  $$('.un>button').forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; open[ok] = o ? +b.dataset.u : 0;
    $$('.un>button').forEach(x => { const on = x === b && o; x.setAttribute('aria-expanded', String(on)); x.nextElementSibling.hidden = !on; }); });
  loadDict().then(D => { const el = $('#wod'); if (!el) return; const ws = D.w.map((w, i) => ({ w, i })).filter(x => x.w.g.includes(G.id) && x.w.d); if (!ws.length) return;
    const { w, i } = ws[(DAY() * 7) % ws.length];
    el.innerHTML = `<h2 class="t1">كلمة اليوم</h2><div class="wod"><div><div class="wdh"><b class="t2" style="font-size:19px">${esc(w.w)}</b>${say(w)}</div><p style="margin:2px 0 8px">${rich(w.m)}</p><a href="#dict">افتح القاموس</a></div>${pict(w.d)}</div>`; tex(el); });
}
JM.grade = viewGrade;
JM.home = () => { const g = store.get('jm_grade'); return g && S.data.grades.find(x => x.id === g) ? viewGrade(g) : viewGrades(); };

/* ---------- daily training ---------- */
// S.prog._d<class>[question] = [last mark, day it comes back (0 = finished), was wrong before, day answered]; S.prog._t<class> = today's five
const EXN = { easy: 0, med: 1, hard: 2, chal: 3 };
function pickFive(G, notes, skip) {
  const all = lessonsOf(G).filter(x => ((notes[x.key] || {}).ex || []).length), d = P('_d' + G.id), day = DAY(), out = [], why = {};
  const add = (id, w) => { if (out.length < 5 && !out.includes(id) && !(skip || []).includes(id)) { out.push(id); why[id] = w; return true; } return false; };
  const cur = Math.max(0, all.findIndex(x => x.key === lastOf(G).key)), seen = P('_seen');
  const fresh = (x, m) => (x ? notes[x.key].ex.map((_, i) => `${x.key}:${i}`) : []).slice(0, m || 9).filter(id => !d[id]);
  // how far he has got: the last lesson he opened, or a next lesson whose first three questions he has already tried
  let far = cur; all.forEach((x, i) => { if (seen[x.key] && i > far) far = i; });
  while (all[far + 1] && [0, 1, 2].every(i => d[`${all[far + 1].key}:${i}`])) far++;
  const nx = all[far + 1], unit = uid(all[cur]);
  let n = 0; for (const id of fresh(all[cur])) if (n < 2 && add(id, 'من درسك')) n++;
  for (const id of fresh(nx, 3)) if (n < 2 && add(id, 'الدرس التالي')) n++;
  n = 0; for (const id of Object.entries(d).filter(([id, a]) => a[1] && a[1] <= day && findLesson(id.split(':')[0])).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(e => e[0])) if (n < 2 && add(id, 'مما أخطأت فيه')) n++;
  const old = all.slice(0, far + 1).filter((x, i) => i < cur && uid(x) !== unit);
  for (let i = 0; i < old.length; i++) { const x = old[(day * 5 + i * 3) % old.length], id = fresh(x)[0]; if (id && add(id, 'من وحدة سابقة')) break; }
  for (const id of fresh(all[cur])) add(id, 'من درسك');
  for (const x of all.slice(0, far + 1).reverse()) for (const id of fresh(x)) add(id, uid(x) === unit ? 'من هذه الوحدة' : 'من وحدة سابقة');
  for (const id of fresh(nx, 3)) add(id, 'الدرس التالي');
  for (const [id] of Object.entries(d).filter(([id, a]) => !a[1] && findLesson(id.split(':')[0])).sort((a, b) => (a[1][3] || 0) - (b[1][3] || 0))) add(id, 'مراجعة');
  for (const x of all) for (const id of fresh(x)) add(id, 'مراجعة');
  const lv = id => { const [k, i] = id.split(':'); return EXN[notes[k].ex[+i].lv] || 0; };
  return { s: out.sort((a, b) => lv(a) - lv(b)), w: why };
}
function today5(G, notes, again) {
  const k = '_t' + G.id; let t = P(k); const day = DAY();
  const good = t.d === day && t.s && t.s.length && t.s.every(id => { const [q, i] = id.split(':'); return ((notes[q] || {}).ex || [])[+i]; });
  if (!good || again) { const f = pickFive(G, notes, good ? (t.x || []).concat(t.s) : []), d = P('_d' + G.id); t = S.prog[k] = { d: day, s: f.s, w: f.w, m: {}, b: Object.fromEntries(f.s.filter(id => d[id]).map(id => [id, d[id]])), x: good ? (t.x || []).concat(t.s) : [] }; saveProg(); }
  return t;
}
function markDaily(G, t, id, v) {
  const d = P('_d' + G.id), was = t.b[id], day = DAY(), log = P('_log');
  if (t.m[id] === undefined) log[day] = (log[day] || 0) + 1;
  d[id] = v === 1 ? [1, was && was[1] && was[0] < 1 ? day + 7 : 0, was ? was[2] : 0, day] : [v, day + (v === 0 ? 2 : 4), 1, day];
  t.m[id] = v; for (const k in log) if (+k < day - 40) delete log[k]; saveProg();
  if (v > 0 && window.JMT) JMT.solvedOnce('d_' + id);
}
const fiveBar = (t, i) => `<div class="five" role="img" aria-label="حللت ${t.s.filter(x => t.m[x] !== undefined).length} من ${t.s.length}">${t.s.map((id, k) => { const v = t.m[id]; return `<span class="${v === 1 ? 'v1' : v === .5 ? 'v5' : v === 0 ? 'v0' : ''}${k === i ? ' on' : ''}">${k + 1}</span>`; }).join('')}</div>`;
function weekStrip() {
  const log = P('_log'), day = DAY(), wd = new Date().getDay(), N = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  return `<p class="say" style="margin:0 0 8px">كم سؤالًا حللت كل يوم</p><ul class="week">${N.map((n, i) => { const c = log[day - wd + i] || 0; return `<li class="${c ? 'y' : ''}${i === wd ? ' n' : ''}"><b>${i > wd ? '' : c}</b>${n}</li>`; }).join('')}</ul>`;
}
async function viewDaily() {
  quiet(); setNav('daily'); const G = G_(S.grade); setGC(G.id);
  app.innerHTML = '<div class="wrapx task"><div class="empty">لحظة، نختار أسئلتك…</div></div>';
  const notes = await loadNotes(G.id); if (location.hash !== '#daily') return;
  const t = today5(G, notes); let i = t.s.findIndex(id => t.m[id] === undefined); if (i < 0) return dailyEnd(G, t); dailyQ(G, notes, t, i);
}
function dailyQ(G, notes, t, i) {
  const id = t.s[i], [key, n] = id.split(':'), f = findLesson(key), e = notes[key].ex[+n], st = e.steps || [], lv = LVN[LVX[e.lv] || e.lv];
  const hint = st.length > 1 && st[0][1] ? st[0][1] : '';
  app.innerHTML = `<div class="wrapx task"><div class="top"><div><h1 class="t0">تدريب اليوم</h1><p class="say">${GSHORT[G.id]}. حل على ورقة، ثم افتح الحل وقارن.</p></div>${fiveBar(t, i)}</div>
    <article class="qp"><div class="why1"><span>${t.w[id] || ''}: ${esc(bare(f.L.t))}</span><span>${lv ? lv[0] : ''}</span></div>
      <div class="q1">${rich(cleanQ(e.q))}</div>${e.opts ? `<div class="opts">${e.opts.map((o, k) => `<button type="button" data-o="${k}"><i>${'أبجد'[k]}</i><span>${rich(o)}</span></button>`).join('')}</div>` : ''}
      ${hint ? `<p class="hint" hidden>${rich(hint)}</p>` : ''}${stepsHTML(st)}<div class="exa" style="margin:0" hidden><b>الجواب:</b> ${rich(e.a)}</div>
      <div class="rowx" style="margin:0" id="acts">${hint ? '<button type="button" class="big line" data-h>تلميح</button>' : ''}<button type="button" class="big" data-s>${st.length ? 'الحل خطوة خطوة' : 'أظهر الجواب'}</button>${st.length > 1 ? '<button type="button" class="big line" data-a>أظهر الجواب</button>' : ''}</div></article>
    <section id="mk" hidden><h2 class="t2" style="margin-bottom:8px">كيف كان حلّك؟</h2><div class="mark3"><button type="button" style="--c:var(--easy)" data-v="1">صحيح</button><button type="button" style="--c:var(--med)" data-v="0.5">نصفه صحيح</button><button type="button" style="--c:var(--hard)" data-v="0">خطأ</button></div></section>
    <div class="rowx" style="justify-content:space-between;margin:0"><div class="rowx" style="margin:0"><a class="btn" href="#n-${key}">شرح الدرس</a><button type="button" class="btn" id="calc">الآلة الحاسبة</button></div>${t.s.length > 1 ? '<button type="button" class="btn" id="skip">تخطَّ</button>' : ''}</div></div>`;
  tex(app); JM.fitM(app);
  const li = $$('.steps>li'), ans = $('.exa'), mk = $('#mk'), sb = $('[data-s]'), ab = $('[data-a]'); let k = 0;
  const next = () => { const o = [...t.s.keys()].map(x => (x + i + 1) % t.s.length).find(x => t.m[t.s[x]] === undefined); scrollTo(0, 0); return o === undefined ? dailyEnd(G, t) : dailyQ(G, notes, t, o); };
  const step = () => { if (k < li.length) li[k++].hidden = false; JM.fitM(app); const end = k >= li.length; if (end) { ans.hidden = false; mk.hidden = !!e.opts && picked === null ? false : mk.hidden; mk.hidden = false; sb.hidden = true; if (ab) ab.hidden = true; } else sb.textContent = `الخطوة التالية (${k + 1} من ${li.length})`; };
  let picked = null;
  sb.onclick = step; if (ab) ab.onclick = () => { ans.hidden = false; mk.hidden = false; ab.hidden = true; };
  const hb = $('[data-h]'); if (hb) hb.onclick = () => { $('.hint').hidden = false; hb.hidden = true; };
  $$('[data-v]').forEach(b => b.onclick = () => { markDaily(G, t, id, +b.dataset.v); next(); });
  $$('[data-o]').forEach(b => b.onclick = () => { if (picked !== null) return; picked = +b.dataset.o; const good = picked === e.ok; markDaily(G, t, id, good ? 1 : 0);
    $$('[data-o]').forEach((x, j) => { x.disabled = true; x.classList.add(j === e.ok ? 'right' : j === picked ? 'wrong' : 'dim'); });
    mk.innerHTML = `<p class="fb1 ${good ? 'ok' : 'no'}"><b>${good ? 'صحيح.' : 'ليس هذا.'}</b> ${good ? '' : 'افتح الحل وانظر أين الفرق.'}</p><button type="button" class="big" id="nx" style="margin-top:10px">السؤال التالي</button>`; mk.hidden = false; $('#nx').onclick = next; });
  $('#calc').onclick = () => window.JMT && JMT.openTool('c');
  const sk = $('#skip'); if (sk) sk.onclick = () => { const o = [...t.s.keys()].map(x => (x + i + 1) % t.s.length).find(x => t.m[t.s[x]] === undefined); scrollTo(0, 0); dailyQ(G, notes, t, o === undefined ? i : o); };
}
function dailyEnd(G, t) {
  const v = t.s.map(id => t.m[id]), ok = v.filter(x => x === 1).length, bad = [...new Set(t.s.filter(id => t.m[id] < 1).map(id => id.split(':')[0]))].map(findLesson);
  app.innerHTML = `<div class="wrapx task"><div class="top"><div><h1 class="t0">أنهيت تدريب اليوم</h1><p class="say">${ok === t.s.length ? 'كل الأجوبة صحيحة.' : `${ok} صحيحة من ${t.s.length}. ما أخطأت فيه يعود إليك بعد يومين.`}</p></div>${fiveBar(t, -1)}</div>
    ${bad.length ? `<section><h2 class="t1">راجع هذا أولًا</h2><ul class="lnks">${bad.map(f => `<li><a href="#n-${f.key}"><span>${esc(bare(f.L.t))}<small>الوحدة ${f.U.u}: ${esc(bare(f.U.t))}</small></span><span>الشرح</span></a></li>`).join('')}</ul></section>` : ''}
    <section><h2 class="t1">هذا الأسبوع</h2>${weekStrip()}</section>
    <div class="rowx" style="margin:0"><button type="button" class="big" id="more">5 أسئلة أخرى</button><a class="big line" href="#g-${G.id}">ارجع إلى دفترك</a></div></div>`;
  $('#more').onclick = async () => { today5(G, await loadNotes(G.id), true); scrollTo(0, 0); viewDaily(); };
}

/* ---------- dictionary ---------- */
const pict = d => d && DICT.d[d] ? `<svg class="dw" viewBox="0 0 120 90" aria-hidden="true">${DICT.d[d]}</svg>` : '';
const canSay = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const say = w => `<span class="en">${esc(w.e)}</span>${canSay ? `<button type="button" class="spk" data-say="${esc(w.e.replace(/\s*\([^)]*\)/g, '').replace(/ \/ .*/, ''))}" aria-label="اسمع اللفظ بالإنجليزية">${ico('speak')}</button>` : ''}`;
function lessonFor(w, g) { const ks = w.k || []; const n = x => parseInt(x, 10); return ks.find(k => k.startsWith(g + '-')) || [...ks].reverse().find(k => n(k) <= n(g)) || ''; }
function openWord(i, g) {
  const w = DICT.w[i], k = lessonFor(w, g || S.grade), f = k && findLesson(k), dl = $('#wordDlg'), here = location.hash.slice(1) === 'n-' + k;
  $('#wd').innerHTML = `<div class="wd"><div class="wdh"><h3 tabindex="-1">${esc(w.w)}</h3><button type="button" class="ic" data-close aria-label="إغلاق">✕</button></div><div class="wdh" style="justify-content:flex-start">${say(w)}</div>${pict(w.d)}<p>${rich(w.m)}</p><div class="xm">${rich(w.x)}</div>${f && !here ? `<a class="less" href="#n-${k}">درس: ${esc(bare(f.L.t))}${f.G.id !== S.grade ? `، ${GSHORT[f.G.id]}` : ''}</a>` : ''}</div>`;
  tex($('#wd')); if (!dl.open) dl.showModal(); $('#wd h3').focus();
}
async function viewDict(g) {
  quiet(); setNav('dict'); setGC(null); const all = g === 'all'; if (!all && !S.data.grades.find(x => x.id === g)) g = S.grade;
  app.innerHTML = '<div class="wrapx task"><div class="empty">لحظة…</div></div>'; const D = await loadDict(); if (!/^#dict/.test(location.hash)) return;
  app.innerHTML = `<div class="wrapx task" style="max-width:820px"><div><h1 class="t0">القاموس</h1><p class="say">معنى الكلمة بكلام سهل، واسمها بالإنجليزية.</p></div>
    <input class="fin" id="dq" type="search" placeholder="اكتب كلمة: الميل، slope" aria-label="ابحث عن كلمة" autocomplete="off">
    <div class="chips" role="group" aria-label="الصف">${S.data.grades.map(G => `<button type="button" data-dg="${G.id}" style="--cc:${HEX[G.id]}" aria-pressed="${G.id === g}">${G.id === '12B' ? '12 أعمال' : G.id}</button>`).join('')}<button type="button" data-dg="all" aria-pressed="${all}">الكل</button></div><div id="dl"></div></div>`;
  const inp = $('#dq'), box = $('#dl');
  const draw = () => {
    const q = norm(tidy(inp.value)), hit = D.w.map((w, i) => ({ w, i, t: norm([w.w, ...w.f, w.e].join(' ')) })).filter(x => q ? q.split(' ').every(p => x.t.includes(p)) : all || x.w.g.includes(g));
    if (q) hit.sort((a, b) => (norm(b.w.w).includes(q) - norm(a.w.w).includes(q)) || a.i - b.i);
    let sec = ''; box.innerHTML = hit.length ? hit.map(({ w, i }) => { const k = lessonFor(w, all ? w.g[0] : g), f = k && findLesson(k), h = !q && w.s !== sec ? `<h2 class="t1 dsec">${esc(sec = w.s)}</h2>` : '';
      return `${h}<article class="we" id="w${i}"><div><div class="hd"><b>${esc(w.w)}</b>${say(w)}</div><p>${rich(w.m)}</p><div class="xm">${rich(w.x)}</div>${f ? `<a class="less" href="#n-${k}">درس: ${esc(bare(f.L.t))}</a>` : ''}</div>${pict(w.d)}</article>`; }).join('') : '<p class="say">لم نجد هذه الكلمة. جرّب كلمة أقصر، أو اكتبها بالإنجليزية.</p>';
    tex(box);
  };
  inp.oninput = () => { clearTimeout(inp.t); inp.t = setTimeout(draw, 140); }; draw();
  $$('[data-dg]').forEach(b => b.onclick = () => { const v = b.dataset.dg; history.replaceState(null, '', '#dict-' + v); viewDict(v); });
}
// words of the dictionary inside a lesson: the first time each one appears it gets dots under it
const AR = /[\u0621-\u064A]/, wordRx = {};
function wordsRx(g, u) {
  if (wordRx[u]) return wordRx[u]; const map = {}, all = DICT.w.map((w, i) => ({ w, i })).filter(x => x.w.g.includes(g) && (!x.w.u || x.w.u.includes(u)));
  all.sort((a, b) => (b.w.u ? 1 : 0) - (a.w.u ? 1 : 0)).forEach(({ w, i }) => { for (const f of [w.w, ...w.f]) { const b = bare(f); if (b.length < 3) continue; if (!(b in map)) map[b] = i; if (b.startsWith('ال') && !(('لل' + b.slice(2)) in map)) map['لل' + b.slice(2)] = i; } });
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  return wordRx[u] = { map, rx: keys.length ? new RegExp('([وفبك]?)(' + keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g') : null };
}
function linkWords(root, g, u) {
  const { map, rx } = wordsRx(g, u); if (!rx) return 0; const seen = new Set(), nodes = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim().length > 2 && !n.parentElement.closest('[data-t],.katex,button,a,.lvp,.exh,.after,.pn') ? 1 : 2 }); while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes) {
    const raw = n.data; let flat = ''; const at = []; for (let i = 0; i < raw.length; i++) if (!/[\u064B-\u0652\u0640]/.test(raw[i])) { flat += raw[i]; at.push(i); } at.push(raw.length);
    const cuts = []; rx.lastIndex = 0; let m;
    while ((m = rx.exec(flat))) { const a = m.index, b = a + m[0].length, i = map[m[2]]; if ((a && AR.test(flat[a - 1])) || AR.test(flat[b] || '')) { rx.lastIndex = a + 1; continue; } if (!seen.has(i)) { seen.add(i); cuts.push([at[a + m[1].length], at[b], i]); } }
    if (!cuts.length) continue; const fr = document.createDocumentFragment(); let p = 0;
    for (const [a, b, i] of cuts) { fr.append(raw.slice(p, a)); const e = document.createElement('a'); e.className = 'wd1'; e.href = '#'; e.dataset.w = i; e.dataset.g = g; e.textContent = raw.slice(a, b); fr.append(e); p = b; }
    fr.append(raw.slice(p)); n.replaceWith(fr);
  }
  return seen.size;
}
/** The card that opens the game of the lesson (play/), with the best result on this device. */
const gameCard = f => { let g = {}; try { g = (JSON.parse(localStorage.play_games || '{}') || {})[f.key] || {}; } catch (e) {}
  return `<a class="go ib gm" href="play/#${f.key}"><span class="no">${ico('game')}</span><span class="tx1"><b>${g.best ? 'العب مرة ثانية بأرقام جديدة' : 'العب لعبة الدرس'}</b><span>${g.best ? `أفضل نتيجة: ${g.best} من ${g.of} نجمة` : `مهمّات قصيرة، وآخرها ${f.G.id === '7' ? 'من تمارين الدرس' : 'أسئلة من الكتاب'}`}</span></span>${ico('left')}</a>`; };
/* a lesson is long: a strip that stays on the screen takes him to each part of it */
JM.jumps = (n, L) => {
  if (!n) return ''; const ex = (n.blocks || []).some(b => b.t === 'example'), more = n.ex || [];
  const a = [['.note', 'القاعدة', 1], ['.bnd.bi', 'أنا أحل', ex], ['.bnd.bw', 'نحل معًا', more.length > 0], ['.bnd.by', 'أنت تحل', more.length > 2], ['.mist', 'الأخطاء', L.m && L.m.length]].filter(x => x[2]);
  return a.length < 3 ? '' : `<nav class="jmp" aria-label="أجزاء الدرس">${a.map(([s, t]) => `<button type="button" data-to="${s}">${t}</button>`).join('')}</nav>`;
};
JM.wireJumps = root => {
  const nav = root.querySelector('.jmp'); if (!nav) return; const bs = [...nav.children], at = b => root.querySelector(b.dataset.to), low = () => nav.getBoundingClientRect().bottom + 10;
  const mark = () => { if (!nav.isConnected) return removeEventListener('scroll', mark); let k = 0; bs.forEach((b, i) => { const e = at(b); if (e && e.getBoundingClientRect().top <= low() + 30) k = i; }); bs.forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
  bs.forEach(b => b.onclick = () => { const e = at(b); if (e) scrollTo({ top: scrollY + e.getBoundingClientRect().top - 62 - nav.offsetHeight - 10, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
  addEventListener('scroll', mark, { passive: true }); mark();
};
JM.afterNotes = (root, f) => {
  $$('.fml .ft[data-t]', root).forEach(el => { el.dataset.fx = el.dataset.t; el.removeAttribute('data-t'); el.classList.add('fx'); }); fitFx(root); JM.fitM(root);
  const u = uid(f), a = (h, i, t, s) => `<a class="big line ib" href="#${h}">${ico(i)}${t}</a>`, pn = root.querySelector('.pn');
  if (pn) pn.insertAdjacentHTML('beforebegin', gameCard(f) + `<div class="after">${a('map-' + u, 'map', 'خريطة ذهنية')}${a('rules-' + u, 'rules', 'ورقة القوانين')}${a('cards-' + u, 'cards', 'بطاقات الوحدة')}${a('w-' + f.key, 'sheet', 'ورقة عمل')}</div>`);
  loadDict().then(() => { if (!root.isConnected || !root.querySelector('.note')) return; if (linkWords(root, f.G.id, u)) root.querySelector('.note').insertAdjacentHTML('afterbegin', '<p class="exl">الكلمة التي تحتها نقاط: اضغط عليها لترى معناها.</p>'); });
};

/* ---------- ready for the unit? ---------- */
const mix = (a, seed) => { a = a.slice(); let s = seed * 9301 + 49297; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function viewReady(id) {
  quiet(); const u = unitOf(id); if (!u) return JM.home(); setNav('home'); setGC(u.G.id); S.grade = u.G.id;
  const R = await loadReady(), qs = R[id] || []; if (location.hash !== '#ready-' + id) return; if (!qs.length) return JM.home();
  if (!S.rd || S.rd.id !== id) S.rd = { id, i: 0, a: [], n: DAY() % 97 };
  const r = S.rd; if (r.i >= qs.length) return readyEnd(u, qs, r);
  const q = qs[r.i], op = mix([0, 1, 2], r.n + r.i * 7 + 3), pick = r.a[r.i];
  const bar = `<div class="five">${qs.map((_, k) => `<span class="${r.a[k] === undefined ? '' : r.a[k] === 0 ? 'v1' : 'v0'}${k === r.i ? ' on' : ''}">${k + 1}</span>`).join('')}</div>`;
  app.innerHTML = `<div class="wrapx task"><div class="top"><div><a class="back" href="#g-${u.G.id}">الوحدة ${u.U.u}: ${esc(bare(u.U.t))}</a><h1 class="t0">جاهز للوحدة؟</h1></div>${bar}</div>
    <article class="qp"><div class="q1">${rich(q.q)}</div><div class="opts">${op.map((o, k) => `<button type="button" data-o="${o}"${pick === undefined ? '' : ' disabled'} class="${pick === undefined ? '' : o === 0 ? 'right' : o === pick ? 'wrong' : 'dim'}"><i>${'أبج'[k]}</i><span>${rich(q.o[o])}</span></button>`).join('')}${pick === undefined ? '<button type="button" data-o="9"><i>؟</i><span>لا أعرف</span></button>' : ''}</div>
    ${pick === undefined ? '' : `<p class="fb1 ${pick === 0 ? 'ok' : 'no'}" role="status"><b>${pick === 0 ? 'صحيح.' : pick === 9 ? 'لا بأس.' : 'ليس هذا.'}</b> ${rich(q.w)}</p><button type="button" class="big" id="nx">${r.i < qs.length - 1 ? 'السؤال التالي' : 'النتيجة'}</button>`}</article></div>`;
  tex(app); $$('[data-o]').forEach(b => b.onclick = () => { if (r.a[r.i] === undefined) { r.a[r.i] = +b.dataset.o; viewReady(id); } });
  const nx = $('#nx'); if (nx) { nx.onclick = () => { r.i++; scrollTo(0, 0); viewReady(id); }; nx.focus({ preventScroll: true }); }
}
function readyEnd(u, qs, r) {
  const ok = r.a.filter(x => x === 0).length, bad = qs.filter((_, k) => r.a[k] !== 0), ls = [...new Set(bad.map(q => q.k).filter(Boolean))].map(findLesson).filter(Boolean), tips = bad.filter(q => !q.k);
  P('_r')[u.id] = [ok, DAY()]; saveProg();
  const say1 = ok === 5 ? 'أنت جاهز. ابدأ الوحدة.' : ok >= 3 ? 'أنت قريب. راجع هذا، ثم ابدأ.' : 'راجع هذا أولًا، ثم ارجع وجرّب مرة ثانية.';
  app.innerHTML = `<div class="wrapx task"><div class="top"><div><a class="back" href="#g-${u.G.id}">الوحدة ${u.U.u}: ${esc(bare(u.U.t))}</a><h1 class="t0">${ok} من 5</h1><p class="say">${say1}</p></div><div class="five">${qs.map((_, k) => `<span class="${r.a[k] === 0 ? 'v1' : 'v0'}">${k + 1}</span>`).join('')}</div></div>
    ${ls.length ? `<section><h2 class="t1">دروس تراجعها</h2><ul class="lnks">${ls.map(f => `<li><a href="#n-${f.key}"><span>${esc(bare(f.L.t))}<small>${GSHORT[f.G.id]}</small></span><span>الشرح</span></a></li>`).join('')}</ul></section>` : ''}
    ${tips.length ? `<section><h2 class="t1">تذكّر</h2><ul class="lnks">${tips.map(q => `<li style="border-top:1px solid var(--line);padding:10px 0"><span style="display:block">${rich(q.q)}</span><span class="xm" style="display:block">${rich(q.w)}</span></li>`).join('')}</ul></section>` : ''}
    <div class="rowx" style="margin:0"><a class="big" href="#n-${u.ls[0].key}">ابدأ الوحدة</a><button type="button" class="big line" id="ag">أعد الأسئلة</button></div></div>`;
  tex(app); $('#ag').onclick = () => { S.rd = { id: u.id, i: 0, a: [], n: r.n + 1 }; scrollTo(0, 0); viewReady(u.id); };
}

/* ---------- rules ---------- */
// a long line of rules is cut at its big spaces, so each rule gets its own line
function cutTex(t, all) { const out = []; let d = 0, p = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '{') d++; else if (t[i] === '}') d--; else if (!d) { const m = /^(?:,|\\;|\\text\{ ?,? ?\})?\s*(?:\\qquad|\\quad)\s*/.exec(t.slice(i)) || /^,\\;\s*/.exec(t.slice(i)) || (all && /^,\s*(?:\\[ ;,:]\s*)+/.exec(t.slice(i))); if (m && i > p) { out.push(t.slice(p, i)); i += m[0].length - 1; p = i + 1; } } } out.push(t.slice(p)); return out.map(x => x.trim()).filter(Boolean); }
// a = b = c  ->  a = b / = c ;  a => b  ->  a / => b
function cutEq(t) { const out = []; let d = 0, p = 0, n = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '{') d++; else if (t[i] === '}') d--; else if (!d) { const m = /^(?:\\;|\\ )*\\(?:Rightarrow|iff|Leftrightarrow)(?![a-zA-Z])/.exec(t.slice(i)); if (m && i > p + 3) { out.push(t.slice(p, i)); p = i; i += m[0].length - 1; n = 0; } else if (t[i] === '=' && !/\\(?:left|right|not)$/.test(t.slice(0, i))) { if (n++ && i > p + 3) { out.push(t.slice(p, i)); p = i; } } } } out.push(t.slice(p)); return out.map(x => x.trim()).filter(x => x && !/^\\[ ;]$/.test(x)); }
const K1 = (t, el) => { if (!window.katex) { el.textContent = t; return; } katex.render(t, el, { throwOnError: false, displayMode: false }); };
function fitFx(root) {
  $$('.fx', root).forEach(el => {
    const t = el.dataset.fx; if (!t) return; const big = el.closest('.rr,.rem') ? '' : '\\displaystyle ', K = (x, d) => K1(big + x, d); K(t, el); const pr = !!el.closest('.pr'), w = () => Math.max(0, ...[...el.querySelectorAll('.katex-html')].map(k => k.getBoundingClientRect().width)), room = () => Math.min(el.clientWidth - 2, pr ? 372 : 1e4); // 372: half an A4 page in print
    if (el.clientWidth && w() > room()) { for (const all of [0, 1]) { const c = cutTex(t, all); if (c.length > 1 && w() > room()) { el.textContent = ''; c.forEach(x => { const d = document.createElement('div'); d.style.padding = '2px 0'; K(x, d); el.append(d); }); } } }
    if (el.clientWidth && w() > room()) { const rows = [...el.children].filter(d => d.tagName === 'DIV'), src = rows.length ? cutTex(t, 1) : [t], out = src.flatMap(x => { const d = document.createElement('div'); el.append(d); K(x, d); const k = d.querySelector('.katex-html'), wide = k && k.getBoundingClientRect().width > room(); d.remove(); return wide ? cutEq(x) : [x]; }); if (out.length > src.length) { el.textContent = ''; out.forEach(x => { const d = document.createElement('div'); d.style.padding = '2px 0'; K(x, d); el.append(d); }); } }
    const over = el.clientWidth ? w() : 0; if (pr && over > 372) el.style.setProperty('--ps', (372 / over).toFixed(3));
    if (over > el.clientWidth - 2) el.style.fontSize = Math.max(62, Math.floor((el.clientWidth - 2) / over * 100)) + '%';
  });
}
// a step that is still too wide for the screen gets a little smaller
JM.fitM = root => $$('.mth,.exa .tx,.q1 .tx,.eq .tx', root).forEach(e => { if (!e.offsetParent || e.dataset.fit) return; e.dataset.fit = 1; const d = e.scrollWidth - e.clientWidth; if (d > 1) e.style.fontSize = Math.max(64, Math.floor(e.clientWidth / e.scrollWidth * 100)) + '%'; });
function rulesOf(n, few) { // rules of one lesson: formulas; when there are fewer than two, its lists of steps too
  const out = [], bs = (n && n.blocks) || []; let h = '';
  const nf = bs.filter(b => b.t === 'formula').length;
  for (const b of bs) { if (b.t === 'h') h = b.x; if (b.t === 'formula') out.push({ b: b.label || h, t: b.tex, x: b.x }); if (b.t === 'list' && nf < (few || 2)) out.push({ b: h, l: b.items }); }
  if (!out.length) for (const b of bs) if (b.t === 'def') out.push({ b: b.term, x: b.x });
  return out;
}
const TIGHT = ['9-t1-2', '10-t2-8', '11-t1-2']; // in print these three fit on one page only with smaller gaps
const ruleHTML = r => `<div class="rr"><b>${rich(r.b)}</b>${r.t ? `<span class="fx" data-fx="${esc(r.t)}"></span>` : ''}${r.x ? `<p>${rich(r.x)}</p>` : ''}${r.l ? `<ul>${r.l.map(i => `<li>${rich(i)}</li>`).join('')}</ul>` : ''}</div>`;
async function viewRules(id) {
  quiet(); const u = unitOf(id); if (!u) return JM.home(); setNav('home'); setGC(u.G.id); S.grade = u.G.id; const N = await loadNotes(u.G.id); if (location.hash !== '#rules-' + id) return;
  app.innerHTML = `<div class="wrapx pr" style="padding-block:18px 44px"><div class="noprint"><a class="back" href="#g-${u.G.id}">${GSHORT[u.G.id]}</a></div>
    <div style="display:flex;flex-wrap:wrap;gap:10px 24px;align-items:flex-end;justify-content:space-between;margin-bottom:18px"><div><h1 class="t0" style="font-size:clamp(34px,5vw,54px)">قوانين الوحدة ${u.U.u}</h1><p class="say">${esc(bare(u.U.t))}. ${GSHORT[u.G.id]}، ${TN[u.T.t]}. JOMATH، إعداد د. عامر الدبوبي</p></div><div class="rowx noprint" style="margin:0"><button type="button" class="big" id="pr">اطبع الصفحة</button><a class="big line" href="#map-${id}">خريطة ذهنية</a><a class="big line" href="#cards-${id}">بطاقات</a></div></div>
    <div class="rl${TIGHT.includes(id) ? ' tight' : ''}">${u.ls.map(x => `<section><h2>${x.L.n}. ${esc(bare(x.L.t))}</h2>${rulesOf(N[x.key]).map(ruleHTML).join('')}</section>`).join('')}</div></div>`;
  tex(app); fitFx(app); $('#pr').onclick = () => JM.print();
}

/* ---------- mind map of a unit: the unit in the middle, a branch for every lesson, its main rules on the branch ---------- */
const MAPW = { new: 'الجديد', original: 'الأصلي', pc: 'النسبة', opp: 'المقابل', adj: 'المجاور', hyp: 'الوتر', density: 'الكثافة', 'class width': 'طول الفئة', 'area of': 'مساحة', Area: 'المساحة', 'bin size': 'السعة', 'right triangle': 'المثلث قائم', vertex: 'الرأس', and: 'و', even: 'زوجي', odd: 'فردي', 'sector angle': 'زاوية القطاع', rank: 'الرتبة', 'no real solution': 'لا حل حقيقي', increasing: 'متزايد', decreasing: 'متناقص', 'local max': 'عظمى محلية', 'local min': 'صغرى محلية', 'factor of': 'عامل من عوامل', 'seasonal variation': 'التباين الموسمي', actual: 'الفعلية', estimated: 'المقدّرة', predicted: 'المتوقعة', 'estimate from trend line': 'التقدير من خط الاتجاه', 'mean seasonal variation': 'متوسط التباين الموسمي', 'lower bound': 'الحد الأدنى', 'sum of item sizes': 'المجموع', 'sum of sizes': 'المجموع', waste: 'الفراغ', 'bins used': 'الصناديق' };
function mapRules(n) {
  const bs = (n && n.blocks) || [], ok = t => t.length < 95 && !/\\begin|\\\\/.test(t), f = bs.filter(b => b.t === 'formula'), short = f.filter(b => ok(b.tex));
  if (f.length) return (short.length ? short : f).slice(0, 3).map(b => ({ h: b.label || '', t: b.tex.replace(/\\(?:text|mathrm)\{(\s*)([A-Za-z][A-Za-z /-]*?)(\s*)\}/g, (m, a, w, z) => (MAPW[w] ? `\\text{${a}${MAPW[w]}${z}}` : m)) }));
  const d = bs.filter(b => b.t === 'def').map(b => ({ h: b.term, x: b.x.length < 150 ? b.x : '' })).slice(0, 3); if (d.length) return d;
  return bs.filter(b => b.t === 'list').flatMap(b => b.items).filter(x => x.length < 110).slice(0, 3).map(x => ({ h: '', x }));
}
/** Draws the lines from the middle to every branch. In one column (phones) they hang from one line at the side. */
function mapWires(m) {
  const g = m.querySelector('svg'), z = m.classList.contains('mmp') ? +m.style.zoom || 1 : 1, B = m.getBoundingClientRect(), c = m.querySelector('.mmc').getBoundingClientRect(), one = getComputedStyle(m).getPropertyValue('--one').trim() === '1', r = v => Math.round(v / z * 10) / 10;
  const T = [...m.querySelectorAll('.mmt')].pop().getBoundingClientRect(), trunk = one ? `<path d="M${r(B.width - 7)} ${r(c.bottom - B.top)}V${r(T.top + T.height / 2 - B.top)}" stroke="currentColor"/>` : '';
  g.setAttribute('viewBox', `0 0 ${r(B.width)} ${r(B.height)}`); g.innerHTML = trunk + [...m.querySelectorAll('.mmb')].map(b => {
    const h = b.querySelector('.mmt').getBoundingClientRect(), y = h.top + h.height / 2 - B.top, right = h.left > c.left, x2 = (one || !right ? h.right : h.left) - B.left, col = b.style.getPropertyValue('--c');
    if (one) { const x = B.width - 7; return `<path d="M${r(x)} ${r(y)}H${r(x2)}" stroke="${col}"/>`; }
    const x1 = (right ? c.right : c.left) - B.left, y1 = c.top + c.height / 2 - B.top, k = (x2 - x1) * .55; return `<path d="M${r(x1)} ${r(y1)}C${r(x1 + k)} ${r(y1)} ${r(x2 - k)} ${r(y)} ${r(x2)} ${r(y)}" stroke="${col}"/>`;
  }).join('');
}
const MC = ['#0a7580', '#b71f34', '#1a66bf', '#8a5e00', '#6a34c9', '#12824b', '#bf4f0a', '#33415f'];
async function viewMap(id) {
  quiet(); const u = unitOf(id); if (!u) return JM.home(); setNav('home'); setGC(u.G.id); S.grade = u.G.id; const N = await loadNotes(u.G.id); if (location.hash !== '#map-' + id) return;
  const lines = x => mapRules(N[x.key]).map(r => `<li>${r.h ? `<b>${rich(r.h)}</b>` : ''}${r.t ? `<span class="fx" data-fx="${esc(r.t)}"></span>` : r.x ? `<span>${rich(r.x)}</span>` : ''}</li>`).join('');
  const br = (x, i) => `<li class="mmb" style="--c:${MC[i % 8]}"><a class="mmt" href="#n-${x.key}"><i>${x.L.n}</i>${esc(bare(x.L.t))}</a><ul>${lines(x)}</ul><button type="button" class="mms noprint">أظهر القواعد</button></li>`;
  const half = Math.ceil(u.ls.length / 2), side = (a, k) => `<ul class="mmside">${a.map((x, i) => br(x, i + k)).join('')}</ul>`;
  app.innerHTML = `<div class="wrapx mmw"><div class="noprint mmtop"><div><a class="back" href="#g-${u.G.id}">${GSHORT[u.G.id]}</a><h1 class="t0">خريطة ذهنية</h1><p class="say">اضغط على درس لتفتحه. أو أخفِ القواعد، وحاول أن تتذكرها.</p></div><div class="rowx" style="margin:0"><button type="button" class="big" id="mmh" aria-pressed="false">أخفِ القواعد واختبر نفسك</button><button type="button" class="big line" id="pr">اطبع الخريطة</button></div></div>
    <div class="mmap"><svg aria-hidden="true"></svg>${side(u.ls.slice(0, half), 0)}<div class="mmc"><small>الوحدة ${u.U.u}</small><b>${esc(bare(u.U.t))}</b><small>${GSHORT[u.G.id]} · ${TN[u.T.t]}</small></div>${side(u.ls.slice(half), half)}</div><p class="mmf">JOMATH، إعداد د. عامر الدبوبي</p></div>`;
  const m = $('.mmap'), draw = () => { if (m.isConnected) mapWires(m); }; tex(app); fitFx(app); draw(); if (document.fonts) document.fonts.ready.then(() => { if (m.isConnected) { fitFx(m); draw(); } });
  new ResizeObserver(draw).observe(m);
  $('#mmh').onclick = e => { const on = m.classList.toggle('mmq'); $$('.mmb', m).forEach(b => b.classList.remove('seen')); e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? 'أظهر كل القواعد' : 'أخفِ القواعد واختبر نفسك'; draw(); };
  $$('.mms', m).forEach(b => b.onclick = () => { b.closest('.mmb').classList.add('seen'); draw(); });
  // one landscape page: lay it out at the width of the paper, then make it smaller if it is too tall
  $('#pr').onclick = () => { m.classList.add('mmp'); m.style.zoom = 1; fitFx(m); const z = Math.min(1, 1040 / m.offsetWidth, 670 / m.offsetHeight); m.style.zoom = z.toFixed(3); mapWires(m); const st = document.createElement('style'); st.textContent = '@page{size:A4 landscape;margin:9mm}'; document.head.append(st); const back = () => { removeEventListener('afterprint', back); st.remove(); m.classList.remove('mmp'); m.style.zoom = ''; fitFx(m); draw(); }; addEventListener('afterprint', back); JM.print(); };
}

/* ---------- cards ---------- */
async function viewCards(id) {
  quiet(); const u = unitOf(id); if (!u) return JM.home(); setNav('home'); setGC(u.G.id); S.grade = u.G.id; const [N, D] = await Promise.all([loadNotes(u.G.id), loadDict()]); if (location.hash !== '#cards-' + id) return;
  const keys = u.ls.map(x => x.key), c = P('_c'), deck = [];
  u.ls.forEach(x => { D.w.forEach(w => { if ((w.k || []).includes(x.key)) deck.push({ id: 'w:' + w.w, w }); }); ((N[x.key] || {}).blocks || []).forEach((b, i) => { if (b.t === 'formula') deck.push({ id: `f:${x.key}:${i}`, b, x }); }); });
  const seen = new Set(), cards = deck.filter(k => !seen.has(k.id) && seen.add(k.id));
  const ROUND = 12; let q = cards.filter(k => c[k.id] !== 1), again = 0; if (!q.length) q = cards.slice(); q = q.slice(0, ROUND);
  const total = q.length, back = `<a class="back" href="#g-${u.G.id}">الوحدة ${u.U.u}: ${esc(bare(u.U.t))}</a>`;
  if (!cards.length) { app.innerHTML = `<div class="wrapx task">${back}<h1 class="t0">بطاقات</h1><p class="say">لا بطاقات لهذه الوحدة.</p></div>`; return; }
  const known = () => cards.filter(z => c[z.id] === 1).length;
  const show = () => {
    if (!q.length) { app.innerHTML = `<div class="wrapx task"><div>${back}<h1 class="t0">أنهيت هذه الجولة</h1><p class="say">تعرف الآن ${known()} من ${cards.length}.</p></div><div class="rowx" style="margin:0"><button type="button" class="big" id="ag">${known() < cards.length ? 'جولة أخرى' : 'أعدها من البداية'}</button><a class="big line" href="#rules-${id}">ورقة القوانين</a></div></div>`; $('#ag').onclick = () => { if (known() === cards.length) { cards.forEach(k => delete c[k.id]); saveProg(); } scrollTo(0, 0); viewCards(id); }; return; }
    const k = q[0], left = q.length;
    const front = k.w ? `<small>ما معنى</small><span class="w1">${esc(k.w.w)}</span><span class="en" style="font-size:18px">${esc(k.w.e)}</span>` : `<small>اكتب القاعدة: ${esc(bare(k.x.L.t))}</small><span class="w1" style="font-size:clamp(27px,6.500vw,38px)">${rich(k.b.label || k.x.L.t)}</span>`;
    const bk = k.w ? `${pict(k.w.d)}<span class="m1">${rich(k.w.m)}</span><span class="x1">${rich(k.w.x)}</span>` : `<span class="x1 fx" data-fx="${esc(k.b.tex)}" style="font-size:22px;width:100%"></span>${k.b.x ? `<span class="m1" style="font-size:16.500px">${rich(k.b.x)}</span>` : ''}`;
    app.innerHTML = `<div class="wrapx task"><div class="top"><div>${back}<h1 class="t0">بطاقات</h1></div><p class="cnt"><span>بقي ${left}</span><span>تعرف ${known()} من ${cards.length}</span></p></div><div class="ln"><i style="width:${Math.max(2, (1 - left / Math.max(total, left)) * 100)}%"></i></div>
      <div class="deck"><button type="button" class="fc" id="fc" aria-label="اقلب البطاقة"><span class="ft1">${front}<small>اضغط لتقلب البطاقة</small></span><span class="bk1" aria-hidden="true">${bk}</span></button></div>
      <div class="mark3" id="kn" style="grid-template-columns:1fr 1fr;visibility:hidden"><button type="button" style="--c:var(--hard)" data-k="0">لم أعرفها</button><button type="button" style="--c:var(--easy)" data-k="1">عرفتها</button></div></div>`;
    tex(app); fitFx(app); const fc = $('#fc'), kn = $('#kn');
    fc.onclick = () => { const f = fc.classList.toggle('flip'); fc.children[0].setAttribute('aria-hidden', f); fc.children[1].setAttribute('aria-hidden', !f); kn.style.visibility = 'visible'; };
    $$('[data-k]').forEach(b => b.onclick = () => { const v = +b.dataset.k; c[k.id] = v; saveProg(); q.shift(); if (!v) { again++; q.splice(Math.min(3, q.length), 0, k); } show(); });
  };
  show();
}

/* ---------- worksheets ---------- */
function viewSheets() {
  quiet(); setNav('sheets'); const W = S.sh = S.sh || { g: S.grade }; if (W.g !== S.grade && !W.own) { W.g = S.grade; W.t = W.u = undefined; }
  const G = G_(W.g); setGC(G.id); const T = G.terms.find(t => t.t === (W.t || lastOf(G).T.t)) || G.terms[0], U = T.units.find(x => x.u === W.u) || (lastOf(G).T.t === T.t && T.units.find(x => x.u === lastOf(G).U.u)) || T.units[0], u = unitOf(`${G.id}-${T.t}-${U.u}`);
  app.innerHTML = `<div class="wrapx two"><div class="c1" style="flex:1 1 380px;gap:24px"><div><h1 class="t0">أوراق العمل</h1><p class="say">اختر الصف والوحدة، ثم افتح الورقة واطبعها. الحل في آخر كل ورقة.</p></div>
      <div class="gnum" role="group" aria-label="الصف">${S.data.grades.map(x => `<button type="button" data-g="${x.id}" style="--cc:${HEX[x.id]}" aria-pressed="${x.id === G.id}" aria-label="${GSHORT[x.id]}"><span>${x.id.replace('B', '')}</span><small>${x.id === '12' ? 'أكاديمي' : x.id === '12B' ? 'أعمال' : ''}</small></button>`).join('')}</div>
      <div><div class="seg" role="group" aria-label="الفصل" style="margin-bottom:10px">${G.terms.map(x => `<button type="button" data-t="${x.t}" aria-pressed="${x.t === T.t}">${TN[x.t]}</button>`).join('')}</div><div class="uns" role="group" aria-label="الوحدة">${T.units.map(x => `<button type="button" data-un="${x.u}" aria-pressed="${x.u === U.u}"><i></i>${x.u}. ${esc(bare(x.t))}</button>`).join('')}</div></div></div>
    <div class="c2"><section><h2 class="t1">الوحدة ${U.u}: ${esc(bare(U.t))}</h2><ul class="sl">
      <li><span class="nm"><b>الوحدة كاملة</b><small>سؤالان من كل درس على الأقل</small></span><a class="op1" href="#wu-${u.id}">افتح</a></li><li><span class="nm"><b>اختبار قصير</b><small>20 علامة، حصة واحدة</small></span><a class="op1" href="#wq-${u.id}">افتح</a></li><li><span class="nm"><b>ورقة القوانين</b><small>كل قوانين الوحدة</small></span><a class="op1" href="#rules-${u.id}">افتح</a></li>
      ${u.ls.map((x, i) => `<li${i ? '' : ' class="hr"'}><span class="nm">${x.L.n}. ${esc(bare(x.L.t))}</span><a class="op1" href="#w-${x.key}">افتح</a></li>`).join('')}</ul></section></div></div>`;
  $$('[data-g]').forEach(b => b.onclick = () => { S.sh = { g: b.dataset.g, own: 1 }; viewSheets(); });
  $$('.seg [data-t]').forEach(b => b.onclick = () => { W.t = b.dataset.t; W.u = undefined; viewSheets(); });
  $$('[data-un]').forEach(b => b.onclick = () => { W.t = T.t; W.u = +b.dataset.un; viewSheets(); });
}
let QR = null; const loadQR = () => QR || (QR = new Promise(r => { if (window.qrcode) return r(true); const s = document.createElement('script'); s.src = 'qr.js?v=1'; s.onload = () => r(true); s.onerror = () => r(false); document.head.append(s); }));
const O = { lv: { easy: 1, med: 1, hard: 1, chal: 1 }, sp: 'gp', key: 'a', seed: {} };
const MK = { easy: 1, med: 2, hard: 3, chal: 4 }, MQ = { easy: 2, med: 3, hard: 4 }, MM = { easy: 20, med: 30, hard: 40, chal: 45 };
function chooseItems(kind, id, u, f, N) {
  const seed = O.seed[id] || 0, ex = (k, i) => { const e = ((N[k] || {}).ex || [])[i]; return e ? { e, id: `${k}:${i}` } : null; };
  if (kind === 'w') return ((N[f.key] || {}).ex || []).map((e, i) => ({ e, m: MK[e.lv], id: f.key + ':' + i })).filter(x => O.lv[x.e.lv]);
  if (kind === 'wu') return u.ls.flatMap((x, j) => [u.ls.length < 4 ? 0 : -1, 1 + (seed + j) % 2, 3 + (seed + j) % 2].filter(i => i >= 0).map(i => ex(x.key, i))).filter(Boolean).map(x => ({ ...x, m: MK[x.e.lv] })).filter(x => O.lv[x.e.lv]);
  const out = [], n = u.ls.length; ['easy', 'med', 'med', 'hard', 'hard', 'hard'].forEach((lv, j) => { for (let a = 0; a < n; a++) { const x = u.ls[(seed + j + a) % n], c = ((N[x.key] || {}).ex || []).map((e, i) => ({ e, id: x.key + ':' + i })).filter(z => z.e.lv === lv && !out.some(o => o.id === z.id)); if (c.length) { out.push({ ...c[seed % c.length], m: MQ[lv] }); return; } } });
  return out;
}
const cleanA = a => String(a).replace(/^الإجابة الصحيحة:\s*/, '');
const spanM = n => `(${n === 1 || n === 2 ? M_[n - 1] : count(n, M_)})`;
async function viewSheet(kind, id) {
  quiet(); const f = kind === 'w' ? findLesson(id) : null, u = kind === 'w' ? f && unitOf(uid(f)) : unitOf(id); if (!u) return viewSheets();
  setNav('sheets'); setGC(u.G.id); S.grade = u.G.id; const [N] = await Promise.all([loadNotes(u.G.id), loadQR()]), hash = `#${kind}-${id}`; if (location.hash !== hash) return;
  const items = chooseItems(kind, id, u, f, N), marks = items.reduce((a, x) => a + x.m, 0), n = f && N[f.key];
  const name = kind === 'w' ? bare(f.L.t) : kind === 'wu' ? `مراجعة الوحدة ${u.U.u}` : `اختبار قصير: الوحدة ${u.U.u}`;
  const sub = `${GSHORT[u.G.id]} · ${TN[u.T.t]} · الوحدة ${u.U.u}: ${bare(u.U.t)}${f ? ` · الدرس ${f.L.n}` : ''}`;
  const url = `${SITE}#${f ? 'n-' + f.key : 'rules-' + u.id}`; let qr = '';
  if (window.qrcode) { try { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); } catch (e) { } }
  const head = (p, end) => `<div class="hdr"><div><h1>${esc(name)}</h1><p>${p}${esc(sub)}</p></div><div class="qr"><div><span class="lg">JOMATH</span>${qr ? `امسح الرمز<br>${f ? 'لترى شرح الدرس' : 'لترى قوانين الوحدة'}` : ''}</div>${qr}</div></div>`;
  const rules = kind === 'w' ? rulesOf(n, 1).slice(0, 4) : [], bl = kind === 'w' ? ((n && n.blocks) || []).filter(b => b.t === 'example') : [], exs = bl.length > 1 ? [bl[0], bl[bl.length - 1]] : bl;
  const stp = s => s.map(([m, r], i) => `<div class="sr"><i>${i + 1}.</i><div>${r ? rich(r) : ''}<div class="m" data-t="${esc(m)}"></div></div></div>`).join('');
  const sp = (x, half) => O.sp === 'no' ? '' : `<div class="${O.sp}" data-mm="${(half ? .5 : 1) * MM[x.lv]}" style="height:${(half ? .5 : 1) * MM[x.lv]}mm"></div>`;
  const opw = e => Math.max(...e.opts.map(o => o.length)) > 34 ? ' w2' : '';
  const body = items.map((x, i) => `<div class="qq"><div class="do"><span>${i + 1})</span><span>${rich(cleanQ(x.e.q))}</span><em>${spanM(x.m)}</em></div>${x.e.opts ? `<ol class="op${opw(x.e)}">${x.e.opts.map((o, k) => `<li>${'أبجد'[k]}) ${rich(o)}</li>`).join('')}</ol>` : ''}${sp(x.e, !!x.e.opts)}</div>`).join('');
  const key = O.key === 'no' || !items.length ? '' : `<div class="key">${head('نموذج الإجابة · ')}<div class="dbl"></div><div class="kl${O.key === 's' ? ' one' : ''}">${items.map((x, i) => `<div><b>${i + 1})</b><div>${O.key === 's' ? stp(x.e.steps || []) + `<p class="an">${rich(cleanA(x.e.a))}</p>` : rich(cleanA(x.e.a))}</div></div>`).join('')}</div></div>`;
  const seg = (k, v, o) => `<div class="g1"><b>${k}</b><div class="seg" role="group" aria-label="${k}">${o.map(([a, t]) => `<button type="button" data-set="${v}|${a}" aria-pressed="${v === 'lv' ? !!O.lv[a] : O[v] === a}">${t}</button>`).join('')}</div></div>`;
  const back = f ? lessonHead(f, 'w') : `<div class="noprint" style="padding-top:14px"><a class="back" href="#sheets">أوراق العمل</a></div>`;
  app.innerHTML = `<div class="wrap" style="padding-bottom:30px">${back}<div class="shc">${kind === 'wq' ? '' : seg('المستوى', 'lv', [['easy', 'سهل'], ['med', 'متوسط'], ['hard', 'صعب'], ...(kind === 'w' ? [['chal', 'تحدٍّ']] : [])])}${seg('مكان الحل', 'sp', [['gp', 'مربعات'], ['gl', 'سطور'], ['no', 'بدون']])}${seg('آخر الورقة', 'key', [['a', 'الأجوبة'], ['s', 'الحل كاملًا'], ['no', 'بدون']])}<div class="rowx" style="margin:0"><button type="button" class="big" id="pr">اطبع أو احفظ PDF</button>${kind === 'w' ? (u.G.id === '7' ? '' : `<a class="big line" href="#wb-${id}">أسئلة الكتاب</a>`) : '<button type="button" class="big line" id="oth">أسئلة أخرى</button>'}</div></div>
    <article class="sheet" id="sheet">${head(kind === 'w' ? 'ورقة عمل · ' : '')}<div class="nms"><span>الاسم:</span><span>الشعبة:</span><span>التاريخ:</span><span>العلامة: <b>/ ${marks}</b></span></div><div class="dbl"></div>
      ${rules.length ? `<div class="rem"><h2>تذكّر</h2><div class="gg${rules.length < 2 ? ' one' : ''}">${rules.map(r => `<div><b>${rich(r.b)}</b>${r.t ? `<span class="fx" data-fx="${esc(r.t)}"></span>` : ''}${r.l ? `<br>${r.l.slice(0, 4).map(rich).join('<br>')}` : ''}${!r.t && r.x ? `: ${rich(r.x)}` : ''}</div>`).join('')}</div></div>` : ''}
      ${exs.length ? `<div class="exs">${exs.map((b, i) => `<div><h2>مثال ${i + 1}</h2><p class="q0">${rich(b.q)}</p>${stp(b.steps || [])}<p class="an">${rich(cleanA(b.a))}</p></div>`).join('')}</div>` : ''}
      ${items.length ? `<h2 class="sec">${kind === 'w' ? 'حلّ الأسئلة' : 'أجب عن الأسئلة'}</h2>${body}<p class="fin1">انتهت الأسئلة</p>` : '<p class="fin1">اختر مستوى واحدًا على الأقل.</p>'}
      ${key}<div class="ftr"><span>إعداد د. عامر الدبوبي · JOMATH</span><span>${esc(name)}</span></div></article></div>`;
  const sh = $('#sheet'); tex(sh); fitFx(sh); fitSheet(sh);
  $$('[data-set]').forEach(b => b.onclick = () => { const [v, a] = b.dataset.set.split('|'); if (v === 'lv') O.lv[a] = O.lv[a] ? 0 : 1; else O[v] = a; const y = scrollY; viewSheet(kind, id).then(() => scrollTo(0, y)); });
  $('#pr').onclick = () => JM.print(); const ot = $('#oth'); if (ot) ot.onclick = () => { O.seed[id] = (O.seed[id] || 0) + 1; const y = scrollY; viewSheet(kind, id).then(() => scrollTo(0, y)); };
}
// on A4 the examples stand side by side only when every line fits
function fitSheet(sh) {
  sh.classList.add('meas'); const over = e => [...e.querySelectorAll('.m,.fx,li,.kl>div>div')].some(m => m.scrollWidth > m.clientWidth + 2);
  $$('.exs,.rem .gg,.kl:not(.one)', sh).forEach(e => { if (over(e) || (e.classList.contains('exs') && e.children.length < 2)) e.classList.add('one'); });
  // the squares grow or shrink so that the questions fill their pages and no page is left with one question
  const mm = 96 / 25.4, page = 270 * mm, qs = $$('.qq', sh), sps = qs.map(q => q.querySelector('[data-mm]'));
  if (qs.length && sps.every(Boolean)) {
    const u = sps[0].classList.contains('gl') ? 9 : 5, top = qs[0].getBoundingClientRect().top - sh.getBoundingClientRect().top, txt = qs.map((q, i) => q.offsetHeight - sps[i].offsetHeight + 17), size = (i, k) => Math.max(2, Math.round(sps[i].dataset.mm * k / u)) * u;
    const run = k => { let y = top % page, n = 1; qs.forEach((q, i) => { const h = txt[i] + size(i, k) * mm; if (y + h > page) { n++; y = 0; } y += h; }); return y + 46 > page ? n + 1 : n; };
    const least = run(.5); let k = 1.5; while (k > .5 && run(k) > least) k -= .05; sps.forEach((e, i) => e.style.height = size(i, k) + 'mm');
  }
  sh.classList.remove('meas');
}

/* ---------- search, small helpers, routes ---------- */
// phones: a tap on the picture of the question makes it bigger, a second tap makes it fit again
JM.bigger = el => { const go = () => { const on = el.classList.toggle('zoomin'); el.setAttribute('aria-pressed', String(on)); }; el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-pressed', 'false'); el.setAttribute('aria-label', 'كبّر صورة السؤال'); el.onclick = go; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; };
JM.pic = (el, src, alt) => { const no = () => { el.innerHTML = `<div class="qph">${esc(el.dataset.page || 'افتح الكتاب على هذا السؤال.')}</div>`; }; if (!src) return no(); const i = new Image(); i.alt = alt; i.loading = 'lazy'; i.onerror = no; i.src = src; el.innerHTML = ''; el.append(i); };
JM.print = () => { if (window.JM_PREVIEW) return toast('<span>الطباعة تعمل على الموقع نفسه، وليس في هذه التجربة.</span>'); window.print(); };
JM.afterMe = () => { const h = app.querySelector('.chead'); if (h) h.insertAdjacentHTML('afterend', `<div style="display:flex;flex-wrap:wrap;gap:14px 40px;align-items:flex-end;margin-bottom:18px;--gt:${HEX[S.grade]}"><div style="flex:1 1 300px;max-width:440px"><h2 class="t1">هذا الأسبوع</h2>${weekStrip()}</div><a class="big" href="#daily">تدريب اليوم</a></div>`); };
function find(q) {
  const box = $('#fr'), t = norm(tidy(q)); if (t.length < 2) { box.innerHTML = ''; return; } const ws = t.split(' ');
  const a = searchIdx().filter(r => ws.every(w => r.t.includes(w))).sort((x, y) => (y.x.G.id === S.grade) - (x.x.G.id === S.grade)).slice(0, 14), b = (DICT ? DICT.w : []).map((w, i) => ({ w, i })).filter(x => ws.every(w => norm([x.w.w, ...x.w.f, x.w.e].join(' ')).includes(w))).slice(0, 4);
  box.innerHTML = b.map(({ w, i }) => `<a href="#" data-w="${i}"><b>${esc(w.w)} <span class="en">${esc(w.e)}</span></b><small>القاموس</small></a>`).join('') + a.map(({ x }) => `<a href="#n-${x.key}"><b>${esc(bare(x.L.t))}</b><small>${GSHORT[x.G.id]}، ${TN[x.T.t]}، الوحدة ${x.U.u}: ${esc(bare(x.U.t))}</small></a>`).join('') || '<p>لا نتائج. جرّب كلمة أقصر.</p>';
}
$('#fq').addEventListener('input', e => find(e.target.value));
document.addEventListener('click', e => {
  const c = s => e.target.closest(s); let b;
  if (c('[data-find]')) { loadDict(); $('#findDlg').showModal(); $('#fq').value = ''; $('#fr').innerHTML = ''; $('#fq').focus(); return; }
  if ((b = c('[data-say]'))) { try { speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(b.dataset.say); s.lang = 'en-GB'; s.rate = .85; speechSynthesis.speak(s); } catch (x) { } return; }
  if ((b = c('[data-w]'))) { e.preventDefault(); const d = $('#findDlg'); if (d.open) d.close(); openWord(+b.dataset.w, b.dataset.g); return; }
  const dl = c('dialog#wordDlg,dialog#findDlg'); if (dl && (e.target === dl || c('[data-close]') || c('a[href^="#"]'))) dl.close();
});
JM.routes.push([/^home$/, JM.home], [/^grades$/, viewGrades], [/^g-(.+)$/, viewGrade], [/^(?:notes|questions)$/, () => viewGrade(S.grade)], [/^(?:notes|questions)-(.+)$/, viewGrade], [/^daily$/, () => { if (store.get('jm_grade')) return viewDaily(); viewGrades(true); $('#sayg').classList.add('ask'); }], [/^dict$/, () => viewDict(S.grade)], [/^dict-(.+)$/, viewDict],
  [/^ready-(.+)$/, viewReady], [/^rules-(.+)$/, viewRules], [/^map-(.+)$/, viewMap], [/^cards-(.+)$/, viewCards], [/^sheets$/, viewSheets], [/^(w|wu|wq)-(.+)$/, viewSheet]);
if (window.JM_PREVIEW) { // the private preview: no pictures of the book, no printing, no counters
  const d = $('#demo'); d.hidden = false; d.firstElementChild.textContent = 'نسخة للتجربة. الطباعة وصور أسئلة الكتاب تعمل على الموقع نفسه فقط.';
  $$('.stat-live').forEach(e => e.hidden = true);
  JM.routes.unshift([/^(min|wb-.+)$/, h => { quiet(); setNav(h === 'min' ? 'min' : 'sheets'); setGC('12'); app.innerHTML = `<div class="wrapx task"><h1 class="t0">${h === 'min' ? 'الأسئلة الوزارية' : 'أسئلة الكتاب'}</h1><p class="say">هذه الصفحة فيها صور كثيرة، فلم نضعها في نسخة التجربة. محتواها لم يتغير، وتجدها على الموقع.</p><div class="rowx" style="margin:0"><a class="big" href="${SITE}#${h}">افتحها على الموقع</a><a class="big line" href="#home">دروسي</a></div></div>`; }]);
}
JM.test = { pickFive, today5, markDaily, DAY, linkWords, cutTex, rulesOf, chooseItems, loadDict, loadReady, unitOf, viewDaily, O };
})();
