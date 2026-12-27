/* Question bank for both sites: a new question with new numbers every time, in English and Arabic.
   A maker returns { q:[en,ar], the answer, st:[[en,ar,maths]], tr:[[wrong value,en,ar]] }. Maths stands between $ … $ in the Hub's short markup ([a//b] fraction, ^{ } power, √{ } root).
   Answers: v number (dp: round to dp places, sf: significant figures) · set: numbers in any order · pt: numbers in order · ex: expression · iq: inequality · ch: choices, the first one is right. */
export const G = {};
const pick = (a) => a[Math.floor(Math.random() * a.length)], r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), nz = (a, b) => { let x; do x = r(a, b); while (!x); return x; };
const cl = (x) => +x.toFixed(9), whole = (x) => Math.abs(x - Math.round(x)) < 1e-7, gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const until = (make, ok) => { for (let i = 0; i < 9000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers'); };
const rad = Math.PI / 180, sin = (d) => Math.sin(d * rad), cos = (d) => Math.cos(d * rad), tan = (d) => Math.tan(d * rad), PI = Math.PI, sq = Math.sqrt;
/* writing */
const N = (x) => { x = cl(x); const [a, b] = String(Math.abs(x)).split('.'); return (x < 0 ? '−' : '') + (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, '\u2009') : a) + (b ? '.' + b : ''); };
const P = (x) => (x < 0 ? `(${N(x)})` : N(x)), D = (x, d) => N(+x.toFixed(d)), S = (x) => (x < 0 ? ` − ${N(-x)}` : ` + ${N(x)}`);
const F = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? N(n) : `${n < 0 ? '−' : ''}[${N(Math.abs(n))}//${N(d)}]`; };
/** a·x with 1 and −1 left out; poly([3,-2,1]) = 3x² − 2x + 1 */
const T = (a, x) => (a === 1 ? x : a === -1 ? '−' + x : N(a) + x), X = (n, v = 'x') => (n === 0 ? '' : n === 1 ? v : `${v}^{${N(n)}}`);
const sum = (ts) => { let o = ''; ts.forEach(([a, x]) => { if (!a) return; const t = x ? T(Math.abs(a), x) : N(Math.abs(a)); o += o ? (a < 0 ? ' − ' : ' + ') + t : (a < 0 ? '−' : '') + t; }); return o || '0'; };
const poly = (c, v = 'x') => sum(c.map((a, i) => [a, X(c.length - 1 - i, v)])), br = (a, b, v = 'x') => `(${sum([[a, v], [b, '']])})`;
const at = (c, x) => c.reduce((s, a) => s * x + a, 0), der = (c) => c.slice(0, -1).map((a, i) => a * (c.length - 1 - i));
const jx = (c, v = 'x') => c.map((a, i) => `(${a})*${v}^${c.length - 1 - i}`).join('+');
const root = (n) => { let k = 1; for (let i = Math.floor(sq(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; n /= i * i; break; } return [k, n]; }, surd = (k, n) => (n === 1 ? N(k) : `${k === 1 ? '' : k === -1 ? '−' : N(k)}√{${n}}`);
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1)), nCr = (n, k) => Math.round(fact(n) / fact(k) / fact(n - k)), nPr = (n, k) => Math.round(fact(n) / fact(n - k));
/** area to the left of z under the normal curve */
const phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), y = Math.exp(-z * z / 2) / sq(2 * PI) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - y : y; };

/* ---------- reading what the student typed ---------- */
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
export function plain(t) {
  return String(t == null ? '' : t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.').replace(/،/g, ',').replace(/[−–—]/g, '-').replace(/[\u00A0\u2009\u202F]/g, ' ')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^(' + [...m].map((c) => (c === '⁻' ? '-' : SUPS.indexOf(c))).join('') + ')').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/=</g, '<=').replace(/=>/g, '>=').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/θ/g, 't').replace(/√/g, 'sqrt').replace(/[%°$£]/g, '').trim();
}
const FN = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs };
/** The value of an expression: 3x^2, 2(x-1), √8, 1/2 x, e^(2x), ln x. Throws when it cannot be read. */
export function evaluate(src, vars = {}) {
  const s = src.replace(/\s+/g, ''); let i = 0;
  const E = () => { let v = M(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + M() : v - M(); return v; };
  const M = () => { let v = U(); for (;;) { if (s[i] === '*') { i++; v *= U(); } else if (s[i] === '/') { i++; v /= U(); } else if (s[i] && /[\w(.]/.test(s[i])) v *= W(); else return v; } };
  const U = () => (s[i] === '-' ? (i++, -U()) : s[i] === '+' ? (i++, U()) : W());
  const W = () => { const b = A(); if (s[i] === '^') { i++; return Math.pow(b, U()); } return b; };
  const A = () => {
    if (s[i] === '(') { i++; const v = E(); if (s[i] !== ')') throw 0; i++; return v; }
    let m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (m) { i += m[0].length; return +m[0]; }
    m = /^(sqrt|sin|cos|tan|sec|ln|log|exp|abs)/.exec(s.slice(i)); if (m) { i += m[0].length; let p = 1; if (s[i] === '^') { i++; p = A(); } let v; if (s[i] === '(') v = A(); else { v = A(); if (m[0] !== 'sqrt') while (s[i] && /[a-z\d]/i.test(s[i]) && !/^(sqrt|sin|cos|tan|ln|log)/.test(s.slice(i))) v *= A(); } return Math.pow(FN[m[0]](v), p); }
    if (s.startsWith('pi', i)) { i += 2; return PI; }
    const c = s[i++]; if (c === 'e' && !('e' in vars)) return Math.E; if (c && c in vars) return vars[c]; if ((c === 'c' || c === 'C') && !('c' in vars)) return 0; throw 0;
  };
  const v = E(); if (i < s.length) throw 0; return v;
}
const num = (t) => { try { let s = plain(t).replace(/^.*[a-z]\s*=\s*/i, '').replace(/(\d)[ ,](?=\d{3}(?!\d))/g, '$1'); if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.'); s = s.replace(/^(-?[\d.]+(?:\/[\d.]+)?)\s*(rad|cm|mm|km|kg|m|g|s|h|jd|j|n|pa|min|hours?|years?|days?|units?)?[\^()/\w]*$/i, (m, a, u) => (u ? a : m)); const v = evaluate(s); return isFinite(v) ? v : null; } catch { return null; } };
const nums = (t) => { const s = plain(t).replace(/\b(or|and)\b|أو|(?<=\d)\s*و\s*(?=[-\d])/g, ',').replace(/[a-z]\s*=/gi, ''); const flat = s.replace(/^\s*\(([^()]*)\)\s*$/, '$1'), l = flat.split(/[,;]/).map((x) => x.trim()).filter(Boolean).map((x) => { const u = /^±|^\+-/.test(x) ? 1 : 0; const v = num(x.replace(/^±|^\+-/, '')); return u && v !== null ? [v, -v] : [v]; }).flat(); return l.length && l.every((x) => x !== null) ? l : null; };
export const tolOf = (x, v) => (x.dp !== undefined ? 0.51 * 10 ** -x.dp : x.sf ? 0.51 * 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - x.sf + 1) : Math.max(6e-4, 1e-7 * Math.abs(v)));
const same = (a, b, vs, lo = 0) => { let n = 0; for (let k = 0; k < 9 && n < 5; k++) { const o = {}; vs.forEach((v) => { o[v] = lo + 0.6 + Math.random() * 2.1; }); let p, q; try { p = evaluate(a, o); } catch { return null; } q = evaluate(b, o); if (!isFinite(q)) continue; if (!isFinite(p) || Math.abs(p - q) > 1e-6 * Math.max(1, Math.abs(q))) return false; n++; } return n > 0; };
/** null: cannot read it · { ok } · { ok: false, why: [en, ar] } */
export function mark(x, t) {
  const no = (v) => { const m = (x.tr || []).find(([w]) => v !== null && Math.abs(w - x.v) > 2 * tolOf(x, x.v) && Math.abs(v - w) <= tolOf(x, w) + 1e-9); return { ok: false, why: m ? [m[1], m[2]] : null }; };
  if (x.ch) return { ok: +t === x.right };
  if (!String(t || '').trim()) return null;
  if (x.v !== undefined) { const v = num(t); return v === null ? null : Math.abs(v - x.v) <= tolOf(x, x.v) + 1e-9 ? { ok: true } : no(v); }
  if (x.set || x.pt) { if (x.pt) t = plain(t).replace(/\s*[*x]\s*10\s*\^?\s*\(?(-?\d+)\)?\s*$/, ', $1'); const w = x.set || x.pt, l = nums(t); if (!l) return null; const near = (a, b) => Math.abs(a - b) <= tolOf(x, b) + 1e-9; if (x.pt) return { ok: l.length === w.length && l.every((v, i) => near(v, w[i])) }; const u = [...new Set(l)]; const hit = w.filter((b) => u.some((a) => near(a, b))).length; return hit === w.length && u.every((a) => w.some((b) => near(a, b))) ? { ok: true } : { ok: false, why: hit && u.length < w.length ? ['That is right, but there is one more answer.', 'هذا صحيح، لكن بقي جواب آخر.'] : null }; }
  if (x.iq) { const m = /^(.+?)(<=|>=|<|>)(.+)$/.exec(plain(t)); if (!m) return null; let [, a, o, b] = m; if (/[a-z]/i.test(b) && !/[a-z]/i.test(a)) { [a, b] = [b, a]; o = o.replace(/[<>]/, (c) => (c === '<' ? '>' : '<')); } const v = num(b); if (v === null) return null; const val = Math.abs(v - x.iq[1]) < 6e-4; return val && o === x.iq[0] ? { ok: true } : { ok: false, why: val ? (o[0] !== x.iq[0][0] ? ['The number is right, but check the direction of the sign.', 'العدد صحيح، لكن راجع اتجاه إشارة المتباينة.'] : ['The number is right. Is the end point included?', 'العدد صحيح. هل القيمة نفسها من الحل؟']) : null }; }
  if (x.ex) { const s = plain(t).replace(/^[a-z](\([a-z]\)|\^\(?-1\)?\([a-z]\))?'?\s*=/i, '').replace(/^d[a-z]\/d[a-z]\s*=/, '').replace(/^∫.*=/, ''); const ok = same(s, x.ex, x.vs || ['x'], x.lo); if (ok === null) return null; if (!ok) return { ok: false }; if (x.need && !x.need.test(s.replace(/\s/g, ''))) return { ok: false, why: x.needSay || ['The value is right, but it is not in the form the question asks for.', 'القيمة صحيحة، لكنها ليست بالصورة المطلوبة.'] }; return { ok: true }; }
  return null;
}
const RND = (x) => (x.dp !== undefined ? (x.dp === 0 ? [' Give your answer correct to the nearest whole number.', ' أقرّب إلى أقرب عدد صحيح.'] : [` Give your answer correct to ${x.dp} decimal place${x.dp > 1 ? 's' : ''}.`, ` أقرّب إلى ${['', 'منزلة عشرية واحدة', 'منزلتين عشريتين', '3 منازل عشرية', '4 منازل عشرية'][x.dp]}.`]) : x.sf ? [` Give your answer correct to ${x.sf} significant figures.`, ` أقرّب إلى ${x.sf} أرقام معنوية.`] : ['', '']);
const show = (x, v) => (x.dp !== undefined ? ((s) => { const [i, d] = s.split('.'); return N(+i) .replace(/^0$/, +i === 0 && s[0] === '-' && +s ? '−0' : '0') + (d ? '.' + d : ''); })(v.toFixed(x.dp)) : x.sf ? N(+v.toPrecision(x.sf)) : N(v));
/** One finished question: text with its rounding rule, and the answer written out. */
export function build(id, L) {
  const x = G[id](), k = L === 'ar' ? 1 : 0, w = (p) => (Array.isArray(p) ? p[k] : p), uu = x.u ? w(x.u) : '', u = uu && uu !== '°' ? ' ' + uu : '', dg = uu === '°' ? '°' : '';
  if (x.ch) { const o = x.ch.map((c, i) => [c, i]).sort(() => Math.random() - 0.5); x.right = o.findIndex(([, i]) => i === 0); x.opts = o.map(([c]) => w(c)); x.ans = x.opts[x.right]; }
  else if (x.a) x.ans = w(x.a); else if (x.v !== undefined) x.ans = `$${show(x, x.v)}${dg}$${u}`; else if (x.set) x.ans = x.set.map((v) => `$${show(x, v)}$`).join(k ? ' أو ' : ' or '); else if (x.pt) x.ans = `$(${x.pt.map((v) => show(x, v)).join(', ')})$`; else if (x.iq) x.ans = `$${x.vr || 'x'} ${{ '<': '<', '>': '>', '<=': '≤', '>=': '≥' }[x.iq[0]]} ${N(x.iq[1])}$`;
  const R = RND(x); return { ...x, id, text: w(x.q) + R[k], steps: x.st.map(([e, a, m]) => [k ? a : e, m || '']), ask: x.ex ? 'ex' : x.ch ? 'ch' : x.iq ? 'iq' : x.set ? 'set' : x.pt ? 'pt' : 'v' };
}
