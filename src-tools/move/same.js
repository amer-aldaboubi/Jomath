/* هل يساوي جواب الطالب الجواب الصحيح؟ 2(x + 1) يساوي 2x + 2. نضع أعدادًا مكان الحروف ونقارن.
   يعمل فقط عندما يكون الجواب عددًا واحدًا أو مقدارًا واحدًا. */
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', 'ⁿ': 'n' };
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x), sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), ln: Math.log, sqrt: Math.sqrt };
/** ما يكتبه الطالب، مثل 1/2 و sqrt(3) و x^2 و ٣س غير مقبولة هنا، يصبح صيغة واحدة. */
export function plain(src) {
  return String(src).trim().replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/√\s*(\d+(?:\.\d+)?|[a-zA-Z])/g, 'sqrt($1)').replace(/√/g, 'sqrt')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+/g, (m) => '^(' + [...m].map((c) => SUP[c]).join('') + ')').replace(/(^|[^a-z])pi(?![a-z])/gi, '$1π').replace(/ln\s*\|([^|]*)\|/g, 'ln($1)').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/[°%]\s*$/, '').trim();
}
/** جواب الكتاب بصيغة TeX يصبح الصيغة نفسها، أو null إذا كان فيه ما لا نقرؤه. */
export function fromTex(t) {
  let s = ' ' + t.replace(/\\(?:left|right|displaystyle|[,;:! ])/g, ' ').replace(/\\[dt]frac/g, '\\frac').replace(/\\frac\s*(\d)\s*(\d)/g, '\\frac{$1}{$2}').replace(/\\frac(\d)\{/g, '\\frac{$1}{').replace(/\^\{?\\circ\}?|\\%/g, '').replace(/\\text\{[^{}]*\}(?:\^\d)?/g, ' ').replace(/\^(\d)(?=\d|[a-zA-Z\\])/g, '^{$1}');
  for (let i = 0; i < 9; i++) s = s.replace(/\\sqrt\[(\d)\]\{([^{}]*)\}/g, '(($2)^(1/$1))').replace(/\\sqrt\s*(\d)/g, 'sqrt($1)').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\^\{([^{}]*)\}/g, '^($1)');
  s = s.replace(/\\cdot|\\times/g, '*').replace(/\\pi/g, 'π').replace(/\\theta/g, 'θ').replace(/\\alpha/g, 'α').replace(/\\(sin|cos|tan|cot|sec|csc|ln)/g, ' $1 ').replace(/\{,\}/g, '');
  return /[\\{}_&]/.test(s) ? null : plain(s);
}

/** Returns a function of the letters, or null when it cannot be read. */
function read(s) {
  if ((s.match(/[a-zA-Z]+/g) || []).some((w) => w.replace(/sqrt|sin|cos|tan|cot|sec|csc|ln/g, ' ').split(' ').some((x) => x.length > 2)) || /^(?:no|so|is|it)$/i.test(s)) return null; // a word, not letters of algebra
  const tk = s.match(/\d+(?:\.\d+)?|\.\d+|sqrt|sin|cos|tan|cot|sec|csc|ln|[a-zA-Zπθαβλμσ]|[-+*/^()]|\S/g) || [];
  let i = 0; const letters = new Set();
  const fail = () => { throw new Error('?'); };
  const sum = () => { let a = term(); while (tk[i] === '+' || tk[i] === '-') { const o = tk[i++], l = a, r = term(); a = o === '+' ? (v) => l(v) + r(v) : (v) => l(v) - r(v); } return a; };
  const starts = (t) => t !== undefined && /^(?:[\d.]|sqrt|sin|cos|tan|cot|sec|csc|ln|[a-zA-Zπθαβλμσ(])/.test(t);
  const term = () => {
    let a = sign();
    for (;;) {
      const l = a;
      if (tk[i] === '*') { i++; const r = sign(); a = (v) => l(v) * r(v); } else if (tk[i] === '/') { i++; const r = sign(); a = (v) => l(v) / r(v); } else if (starts(tk[i])) { if (/^[\d.]/.test(tk[i]) && /^[\d.]/.test(tk[i - 1])) fail(); const r = power(); a = (v) => l(v) * r(v); } else return a;
    }
  };
  const sign = () => { if (tk[i] === '-') { i++; const r = sign(); return (v) => -r(v); } if (tk[i] === '+') i++; return power(); };
  const power = () => { const b = atom(); if (tk[i] === '^') { i++; const e = sign(); return (v) => b(v) ** e(v); } return b; };
  const atom = () => {
    const t = tk[i++];
    if (t === undefined) fail();
    if (/^[\d.]/.test(t)) return () => parseFloat(t);
    if (t === '(') { const a = sum(); if (tk[i++] !== ')') fail(); return a; }
    if (FN[t]) { const p = tk[i] === '^' && t !== 'sqrt' ? (i++, atom()) : null; const a = tk[i] === '(' ? atom() : arg(); return p ? (v) => FN[t](a(v)) ** p(v) : (v) => FN[t](a(v)); }
    if (t === 'π') return () => Math.PI;
    if (t === 'e') return () => Math.E;
    if (/^[a-zA-Zθαβλμσ]$/.test(t)) { letters.add(t); return (v) => v[t]; }
    return fail();
  };
  const arg = () => { let a = power(); while (starts(tk[i]) && !FN[tk[i]]) { const l = a, r = power(); a = (v) => l(v) * r(v); } return a; }; // sin 3x
  try { if (!tk.length) return null; const f = sum(); return i === tk.length ? { f, letters } : null; } catch (e) { return null; }
}

const LEFT = /^\s*(?:[a-zA-Z]{1,2}|\\(?:theta|mu|sigma|alpha|beta|lambda)|[a-zA-Z]'*\([^()=]*\)|\([^()]*\)'*\([^()]*\)|m\\angle\s?[A-Z]{1,3}|\\frac\{dy\}\{dx\}|y'+|\\operatorname\{Var\}\(X\)|[A-Za-z]_\{?\w+\}?)\s*$/;
const WORDS = /^(?:\s*[\u0621-\u064A\u064B-\u0652]+){0,3}\s*\.?\s*$/, NOT = /الأقل|الأكثر|تقريب|أو|كل|لا |غير|نحو/;
/** ما يُفحص: { f, letters, left, tol, alt }، أو null إذا لم يكن الجواب عددًا واحدًا أو مقدارًا واحدًا. */
export function spec(question, answer) {
  const a = String(answer).trim(), m = /^(?:\$([^$]+)\$|(-?\d+(?:\.\d+)?))([^$]*)$/.exec(a);
  if (!m || !WORDS.test(m[3]) || NOT.test(m[3])) return null;
  if (/(?:^|\s)[أبج]\)|\([123]\)|أثبت|برهن|أبر[ّر]|فسّر|بالصورة العشرية|صورة كسر|هل |ارسم|أرسم|مثّل|صيغة علمية|بالصورة العلمية/.test(question)) return null;
  const t = (m[1] || m[2]).replace(/\{,\}/g, '').replace(/\\ln\s*(?:\\left)?\|([^|]*?)(?:\\right)?\|/g, '\\ln($1)'); if (/\\(?:pm|mp|le|ge|neq|lt|gt|in|cup|cap|infty|ldots|dots|cong|sim|parallel|perp|vec|overrightarrow|overline|hat|langle|begin|Rightarrow|triangle|log|quad|mid|emptyset|varnothing|therefore)(?![a-z])|[<>:;,]|\||!/.test(t.replace(/\\[,;:!]/g, ' ').replace(/(\d),(\d{3})(?!\d)/g, '$1$2'))) return null;
  const [exact, ap] = t.split(/\\approx/), eq = exact.split('='); let left = '';
  if (eq.length > 2 || (eq.length === 2 && (!LEFT.test(eq[0]) || !eq[1].trim()))) return null;
  if (eq.length === 2) left = eq[0].trim(); else if (ap !== undefined && LEFT.test(exact)) left = exact.trim();
  const body = eq.length === 2 ? eq[1] : left ? '' : exact, dec = ap && fromTex(ap.replace(/\\,/g, ' '));
  const go = (s) => s && read(s), main = body ? go(fromTex(body)) : null, near = dec && /^\s*-?\d+(?:\.\d+)?$/.test(dec) ? go(dec) : null;
  if (!main && !near) return null;
  if (body && !main) return null;
  const nd = (s) => 0.5 * 10 ** -((/\.(\d+)/.exec(s) || [, ''])[1].length) + 1e-9, pure = body && /^-?\d+(?:\.\d+)?$/.test((fromTex(body) || '').trim());
  const sp = main ? { ...main, left, text: body, tol: pure && /أقرب|قرّب|مقر[ّ]?ب/.test(question) ? nd(fromTex(body)) : 0 } : { ...near, left, text: dec, tol: nd(dec) };
  if (main && near) sp.alt = { ...near, left: '', text: dec, tol: nd(dec) };
  return sp;
}

/** 'same' صحيح، 'near' القيمة التقريبية صحيحة، 'no' خطأ، 'unread' غير مقروء، 'c' ينقص ثابت التكامل فقط */
export function compare(sp, typed) { const r = one(sp, typed); return r === 'no' && sp.alt && one(sp.alt, typed) === 'same' ? 'near' : r; }
function one(sp, typed) {
  let t = String(typed).trim(); if (!t) return 'unread';
  const eq = t.split('='); if (eq.length > 2) return 'unread';
  if (eq.length === 2) { if (!/^\s*[^=\d]{1,12}\s*$/.test(eq[0]) && !/^\s*\(?[a-zA-Z∘' ]+\)?'?\([^)]*\)\s*$/.test(eq[0])) return 'unread'; t = eq[1]; }
  const r = read(plain(t).replace(/\s*[\u0621-\u0652 ]+$/, '')); if (!r) return 'unread';
  if (sp.letters.has('C') && r.letters.has('c') && !sp.letters.has('c')) return one(sp, t.replace(/c(?![a-z(])/g, 'C'));
  if (sp.letters.has('C') && !r.letters.has('C') && /\+\s*C\s*$/.test(sp.text) && one({ ...sp, text: '' }, t + ' + C') === 'same') return 'c';
  if ([...r.letters].some((l) => !sp.letters.has(l))) return 'no';
  let seen = 0;
  for (let k = 0; k < 12 && seen < 5; k++) {
    const v = {}; [...sp.letters].forEach((l, i) => { v[l] = 0.37 + ((k * 0.731 + i * 0.419) % 1) * 2.1 + (k > 5 ? 3 : 0); });
    const a = sp.f(v), b = r.f(v);
    if (!Number.isFinite(a)) continue;
    if (!Number.isFinite(b) || Math.abs(a - b) > Math.max(sp.tol, 1e-7 * Math.max(1, Math.abs(a)))) return 'no';
    seen++;
  }
  return seen ? 'same' : 'unread';
}
