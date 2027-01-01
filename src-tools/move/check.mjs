// يفحص كل قيمة في كل رسمة: لا أعداد ناقصة، لكل سؤال حل، ولا سؤال محلول من البداية، وكل TeX مقروء. التشغيل: node src-tools/move/check.mjs
import * as m from './labs.js'; import { SOLIDS } from './solids.js'; import { createRequire } from 'node:module';
const katex = createRequire(import.meta.url)('../../lib/katex-0.16.11.min.js'), ALL = { ...m.LABS, ...SOLIDS }; let n = 0, bad = 0; const err = (...a) => { console.log(...a); bad++; }, seen = new Set();
const tex = (k, s) => { if ((s.match(/\$/g) || []).length % 2) err('dollar', k, s); for (const x of s.match(/\$[^$]+\$/g) || []) if (!seen.has(x)) { seen.add(x); try { katex.renderToString(x.slice(1, -1), { throwOnError: true, strict: 'error' }); } catch (e) { err('tex', k, x, e.message.slice(0, 80)); } } };
for (const [k, l] of Object.entries(ALL)) {
  let all = [{}]; for (const [v, list, s] of l.v) { if (!list.includes(s)) err('start', k, v); all = all.flatMap((p) => list.map((x) => ({ ...p, [v]: x }))); }
  tex(k, l.head); l.v.forEach((x) => tex(k, x[3])); tex(k, l.hint || '');
  for (const p of all) {
    n++; const S = l.solid ? l.solid(p).map((o) => (o.skin ? [o.skin(0, 0), o.skin(0.3, 0.7), o.skin(1, 1)] : o)) : l.more(p, l.goals[0]); if (/null|NaN/.test(JSON.stringify(S.filter(Boolean)))) err('point', k, JSON.stringify(p));
    const t = [l.eq(p), ...l.say(p, l.goals[0]).filter(Boolean)]; t.forEach((s) => { tex(k, s); if (/NaN|undefined|Infinity|null|--|\+-|=-0(?![.\d])/.test(s)) err(k, JSON.stringify(p), s); }); if (l.solid) l.solid(p).forEach((o) => o.s && tex(k, o.s));
    for (const [at, set] of l.dots) { const a = at(p), q = m.settle(l, p, set(a[0], a[1], p)); if (l.v.some(([v]) => q[v] !== p[v])) err('dot', k, p, q); if (a[1] > l.view[3] || a[1] < l.view[2] || a[0] > l.view[1] || a[0] < l.view[0]) err('dot outside', k, JSON.stringify(p), a); }
  }
  l.goals.forEach((g, i) => { tex(k, g.q || ''); tex(k, g.hint || ''); if (m.solved(l, g, m.first(l, g))) err('already solved', k, i); const sol = all.filter((p) => m.solved(l, g, p)); if (!sol.length) err('no solution', k, i); else console.log(k, i + 1, g.q || 'تطابق', '=>', JSON.stringify(sol[0]), l.eq(sol[0]), sol.length > 1 ? `(${sol.length})` : ''); });
}
for (const [k, v] of Object.entries(m.LAB_OF)) for (const x of v.split(' ')) if (!ALL[x]) err('lab', k, x);
console.log('labs', Object.keys(ALL).length, 'values', n, 'bad', bad); process.exit(bad ? 1 : 0);
