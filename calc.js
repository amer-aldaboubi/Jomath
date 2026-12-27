/* A+ Calc core: expression parser, polynomial tools, solver, stats. No eval. */
(function (root) {
  'use strict';
  const FN1 = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1,
    sqrt: 1, cbrt: 1, abs: 1, log: 1, ln: 1, exp: 1, fact: 1, floor: 1, ceil: 1, conj: 1, arg: 1, re: 1, im: 1,
  };
  const FN2 = { logb: 1, root: 1, npr: 1, ncr: 1, max: 1, min: 1, gcd: 1, lcm: 1 };
  const WORDS = Object.keys(FN1).concat(Object.keys(FN2), ['pi', 'ans', 'diff', 'integ', 'sum', 'ran']).sort((a, b) => b.length - a.length);

  function norm(s) {
    return String(s).toLowerCase()
      .replace(/(\d+(?:\.\d+)?)°(?:(\d+(?:\.\d+)?)′)?(?:(\d+(?:\.\d+)?)″)?/g, (m, a, b, c) => '(' + a + '+' + (b || 0) + '/60+' + (c || 0) + '/3600)')
      .replace(/×|·|⋅/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-')
      .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/ℯ/g, 'e')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '')
      .replace(/(\d|\))exp(?=[-+]?\d)/g, '$1*10^').replace(/×10\^/g, '*10^');
  }
  function tokenize(src) {
    const s = norm(src), t = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const v = parseFloat(s.slice(i, j));
        if (isNaN(v)) throw new Error('Syntax ERROR');
        t.push({ k: 'n', v }); i = j;
      } else if (/[a-z]/.test(c)) {
        let hit = null;
        for (const w of WORDS) if (s.startsWith(w, i)) { hit = w; break; }
        if (hit) { t.push({ k: hit === 'pi' ? 'c' : hit === 'ans' ? 'a' : hit === 'ran' ? 'r' : 'f', v: hit }); i += hit.length; }
        else { t.push({ k: 'v', v: c }); i++; }          // e, x, y ...
      } else if ('+-*/^()!%,=ᴄᴘ'.includes(c)) { t.push({ k: 'o', v: c }); i++; }
      else throw new Error('Syntax ERROR');
    }
    return t;
  }

  // parse -> closure evaluating with env {x,y,ans,deg}
  function parse(src) {
    const t = tokenize(src); let p = 0;
    const peek = () => t[p];
    const isO = (v) => t[p] && t[p].k === 'o' && t[p].v === v;
    function expr() {
      let l = term();
      while (isO('+') || isO('-')) {
        const op = t[p++].v, r = term(), a = l;
        l = op === '+' ? (e) => a(e) + r(e) : (e) => a(e) - r(e);
      }
      return l;
    }
    function startsPrimary() {
      const x = t[p];
      return x && (x.k === 'n' || x.k === 'f' || x.k === 'c' || x.k === 'a' || x.k === 'r' || x.k === 'v' || (x.k === 'o' && x.v === '('));
    }
    function term() {
      let l = comb();
      for (;;) {
        if (isO('*') || isO('/')) {
          const op = t[p++].v, r = comb(), a = l;
          l = op === '*' ? (e) => a(e) * r(e) : (e) => { const d = r(e); if (d === 0) throw new Error('Math ERROR'); return a(e) / d; };
        } else if (startsPrimary()) {
          const r = comb(), a = l; l = (e) => a(e) * r(e);
        } else break;
      }
      return l;
    }
    function comb() { // 5C2 and 5P2, typed as on a school calculator
      let l = unary();
      while (isO('ᴄ') || isO('ᴘ')) { const nm = t[p++].v === 'ᴄ' ? 'ncr' : 'npr', r = unary(), a = l; l = (e) => fn2(nm, a(e), r(e)); }
      return l;
    }
    function unary() {
      if (isO('-')) { p++; const a = unary(); return (e) => -a(e); }
      if (isO('+')) { p++; return unary(); }
      return power();
    }
    function power() {
      const b = postfix();
      if (isO('^')) {
        p++;
        const ex = unary(); // right assoc, allows 2^-3
        return (e) => { const r = Math.pow(b(e), ex(e)); if (!isFinite(r)) throw new Error('Math ERROR'); return r; };
      }
      return b;
    }
    function postfix() {
      let a = primary();
      while (isO('!') || isO('%')) {
        const op = t[p++].v, b = a;
        a = op === '!' ? (e) => factorial(b(e)) : (e) => b(e) / 100;
      }
      return a;
    }
    function args(n) {
      if (!isO('(')) { // sin30, sqrt9 style
        if (n === 1) { const a = power(); return [a]; }
        throw new Error('Syntax ERROR');
      }
      p++; const out = [expr()];
      while (isO(',')) { p++; out.push(expr()); }
      if (isO(')')) p++;         // missing ")" at the end is allowed
      if (out.length !== n) throw new Error('Argument ERROR');
      return out;
    }
    function primary() {
      const x = t[p];
      if (!x) throw new Error('Syntax ERROR');
      if (x.k === 'n') { p++; return () => x.v; }
      if (x.k === 'c') { p++; return () => Math.PI; }
      if (x.k === 'a') { p++; return (e) => e.ans || 0; }
      if (x.k === 'r') { p++; return () => Math.floor(Math.random() * 1000) / 1000; }
      if (x.k === 'v') { p++; const nm = x.v; return (e) => { if (nm === 'e' && !(e && 'e' in e)) return Math.E; if (e && nm in e) return e[nm]; throw new Error('Variable ERROR'); }; }
      if (x.k === 'o' && x.v === '(') { p++; const a = expr(); if (isO(')')) p++; return a; }
      if (x.k === 'f') {
        p++; const nm = x.v;
        if (nm === 'diff' || nm === 'integ' || nm === 'sum') {
          if (!isO('(')) throw new Error('Syntax ERROR');
          p++; const body = expr(), rest = [];
          while (isO(',')) { p++; rest.push(expr()); }
          if (isO(')')) p++;
          if (rest.length !== (nm === 'diff' ? 1 : 2)) throw new Error('Argument ERROR');
          return (e) => {
            const F = (t) => body(Object.assign({}, e, { x: t }));
            if (nm === 'sum') { const a = rest[0](e), b = rest[1](e); if (!Number.isInteger(a) || !Number.isInteger(b) || b < a || b - a > 1e5) throw new Error('Argument ERROR'); let q = 0; for (let i = a; i <= b; i++) q += F(i); return loose(q); }
            return nm === 'diff' ? numDiff(F, rest[0](e)) : numInt(F, rest[0](e), rest[1](e));
          };
        }
        if (FN1[nm]) { const [a] = args(1); return (e) => fn1(nm, a(e), e); }
        const [a, b] = args(2); return (e) => fn2(nm, a(e), b(e));
      }
      throw new Error('Syntax ERROR');
    }
    const f = expr();
    if (p < t.length) throw new Error('Syntax ERROR');
    return f;
  }

  function factorial(n) {
    if (n < 0 || Math.abs(n - Math.round(n)) > 1e-9 || n > 170) throw new Error('Math ERROR');
    let r = 1; for (let i = 2; i <= Math.round(n); i++) r *= i; return r;
  }
  function snap(v) { const r = Math.round(v); if (Math.abs(v - r) < 1e-12 * Math.max(1, Math.abs(v))) return r; return parseFloat(v.toPrecision(13)); }
  function fn1(n, v, e) {
    const D = e && e.deg !== false, k = Math.PI / 180;
    let r;
    switch (n) {
      case 'sin': r = Math.sin(D ? v * k : v); if (D && Math.abs(v % 180) < 1e-12) r = 0; break;
      case 'cos': r = Math.cos(D ? v * k : v); if (D && Math.abs((v - 90) % 180) < 1e-12) r = 0; break;
      case 'tan':
        if (D && Math.abs((v - 90) % 180) < 1e-12) throw new Error('Math ERROR');
        r = Math.tan(D ? v * k : v); if (D && Math.abs(v % 180) < 1e-12) r = 0; break;
      case 'asin': if (Math.abs(v) > 1) throw new Error('Math ERROR'); r = Math.asin(v); if (D) r /= k; break;
      case 'acos': if (Math.abs(v) > 1) throw new Error('Math ERROR'); r = Math.acos(v); if (D) r /= k; break;
      case 'atan': r = Math.atan(v); if (D) r /= k; break;
      case 'sinh': r = Math.sinh(v); break; case 'cosh': r = Math.cosh(v); break; case 'tanh': r = Math.tanh(v); break;
      case 'sqrt': if (v < 0) throw new Error('Math ERROR'); r = Math.sqrt(v); break;
      case 'cbrt': r = Math.cbrt(v); break;
      case 'abs': r = Math.abs(v); break;
      case 'log': if (v <= 0) throw new Error('Math ERROR'); r = Math.log10(v); break;
      case 'ln': if (v <= 0) throw new Error('Math ERROR'); r = Math.log(v); break;
      case 'exp': r = Math.exp(v); break;
      case 'fact': r = factorial(v); break;
      case 'floor': r = Math.floor(v); break; case 'ceil': r = Math.ceil(v); break;
      case 'conj': case 're': r = v; break; case 'im': r = 0; break;
      case 'arg': r = v >= 0 ? 0 : (D ? 180 : Math.PI); break;
    }
    if (!isFinite(r)) throw new Error('Math ERROR');
    return snap(r);
  }
  function fn2(n, a, b) {
    let r;
    switch (n) {
      case 'logb': if (a <= 0 || a === 1 || b <= 0) throw new Error('Math ERROR'); r = Math.log(b) / Math.log(a); break; // logb(base, x)
      case 'root': if (a === 0) throw new Error('Math ERROR'); r = (b < 0 && Math.round(a) % 2 === 1) ? -Math.pow(-b, 1 / a) : Math.pow(b, 1 / a); break; // root(n, x)
      case 'npr': case 'ncr': {
        if (![a, b].every(Number.isInteger) || b < 0 || a < b) throw new Error('Math ERROR');
        r = 1; const m = n === 'ncr' ? Math.min(b, a - b) : b;
        for (let i = 0; i < m; i++) r = n === 'ncr' ? r * (a - i) / (i + 1) : r * (a - i);
        r = r < 9e15 ? Math.round(r) : r; break;
      }
      case 'gcd': case 'lcm': {
        if (![a, b].every(Number.isInteger)) throw new Error('Math ERROR');
        let u = Math.abs(a), w = Math.abs(b); while (w) [u, w] = [w, u % w];
        r = n === 'gcd' ? u : u ? Math.abs(a * b) / u : 0; break;
      }
      case 'max': r = Math.max(a, b); break; case 'min': r = Math.min(a, b); break;
    }
    if (!isFinite(r)) throw new Error('Math ERROR');
    return snap(r);
  }

  function loose(v) {
    if (!isFinite(v)) throw new Error('Math ERROR');
    const r = Math.round(v); if (Math.abs(v - r) < 1e-7 * Math.max(1, Math.abs(v))) return r;
    return parseFloat(v.toPrecision(10));
  }
  function numDiff(F, x0) {
    const h0 = 1e-2 * Math.max(1, Math.abs(x0));
    const D = (h) => (F(x0 + h) - F(x0 - h)) / (2 * h);
    // Richardson extrapolation
    let a = D(h0), b = D(h0 / 2), c = D(h0 / 4);
    const r1 = (4 * b - a) / 3, r2 = (4 * c - b) / 3;
    return loose((16 * r2 - r1) / 15);
  }
  function numInt(F, a, b) {
    if (a === b) return 0;
    let sign = 1; if (a > b) { const t = a; a = b; b = t; sign = -1; }
    const simpson = (fa, fm, fb, l, r) => (r - l) / 6 * (fa + 4 * fm + fb);
    function rec(l, r, fl, fm, fr, whole, tol, depth) {
      const m = (l + r) / 2, lm = (l + m) / 2, rm = (m + r) / 2, flm = F(lm), frm = F(rm);
      const left = simpson(fl, flm, fm, l, m), right = simpson(fm, frm, fr, m, r);
      if (depth <= 0 || Math.abs(left + right - whole) <= 15 * tol) return left + right + (left + right - whole) / 15;
      return rec(l, m, fl, flm, fm, left, tol / 2, depth - 1) + rec(m, r, fm, frm, fr, right, tol / 2, depth - 1);
    }
    const fa = F(a), fb = F(b), fm = F((a + b) / 2);
    return loose(sign * rec(a, b, fa, fm, fb, simpson(fa, fm, fb, a, b), 1e-11, 30));
  }

  function calc(src, opts) {
    const f = parse(src);
    const v = f(Object.assign({}, opts && opts.mem, { ans: opts && opts.ans, deg: !(opts && opts.deg === false) }));
    if (!isFinite(v) || isNaN(v)) throw new Error('Math ERROR');
    return v;
  }

  // ---------- formatting ----------
  function fmt(v) {
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 1e10 || a < 1e-9) {
      const [m, ex] = v.toExponential(9).split('e');
      return (+m).toString() + '×10^' + (+ex);
    }
    return String(parseFloat(v.toPrecision(10)));
  }
  function frac(v, maxDen) {
    maxDen = maxDen || 10000;
    if (!isFinite(v) || Number.isInteger(v)) return null;
    const s = v < 0 ? -1 : 1; let x = Math.abs(v);
    let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
    for (let i = 0; i < 40; i++) {
      const a = Math.floor(b), h2 = a * h1 + h0, k2 = a * k1 + k0;
      if (k2 > maxDen) return null;
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      if (Math.abs(x - h1 / k1) < 1e-11 * Math.max(1, x)) return { n: s * h1, d: k1 };
      const fr = b - a; if (fr < 1e-14) break; b = 1 / fr;
    }
    return null;
  }
  const fracStr = (f) => (f ? f.n + '/' + f.d : null);

  // ---------- exact answers: sums of (fraction) × √n × πᵏ. Gives null when the answer is not of this kind ----------
  const NO = new Error('no exact form');
  const bg = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
  const Rn = (n, d) => { if (d === 0n) throw new Error('Math ERROR'); if (d < 0n) { n = -n; d = -d; } const g = bg(n, d); return [n / g, d / g]; };
  const X = {
    of: (n, d, r, k) => new Map(n === 0n ? [] : [[(r || 1n) + '|' + (k || 0), Rn(n, d === undefined ? 1n : d)]]),
    num(v) { const m = /^(\d+)(?:\.(\d+))?$/.exec(String(v)); if (!m || m[0].length > 15) throw NO; return X.of(BigInt(m[1] + (m[2] || '')), 10n ** BigInt((m[2] || '').length)); },
    add(a, b, s) { const o = new Map(a); b.forEach((q, k) => { const p = o.get(k) || [0n, 1n], z = Rn(p[0] * q[1] + (s || 1n) * q[0] * p[1], p[1] * q[1]); if (z[0] === 0n) o.delete(k); else o.set(k, z); }); if (o.size > 4) throw NO; return o; },
    mul(a, b) {
      let o = new Map();
      a.forEach((q, k) => b.forEach((w, j) => { const [r1, p1] = k.split('|'), [r2, p2] = j.split('|'), x = BigInt(r1), y = BigInt(r2), g = bg(x, y); o = X.add(o, X.of(q[0] * w[0] * g, q[1] * w[1], (x / g) * (y / g), +p1 + +p2)); }));
      return o;
    },
    inv(a) {
      if (!a.size) throw new Error('Math ERROR');
      const e = [...a];
      if (e.length === 1) { const [k, q] = e[0], [r, p] = k.split('|'), n = BigInt(r); return X.of(q[1], q[0] * n, n, -p); }
      if (e.length !== 2 || e.some(([k]) => k.split('|')[1] !== '0')) throw NO;
      const c = new Map([e[0], [e[1][0], [-e[1][1][0], e[1][1][1]]]]); return X.mul(c, X.inv(X.mul(a, c)));
    },
    rat(a) { if (!a.size) return [0n, 1n]; if (a.size === 1 && a.has('1|0')) return a.get('1|0'); throw NO; },
    sqrt(a) {
      const [n, d] = X.rat(a); if (n < 0n) throw new Error('Math ERROR'); if (n === 0n) return a;
      let m = n * d, k = 1n; if (m > 1000000000000n) throw NO;
      for (let f = 2n; f * f <= m; f++) while (m % (f * f) === 0n) { m /= f * f; k *= f; }
      return X.of(k, d, m);
    },
    pow(a, b) {
      const [n, d] = X.rat(b); let o = X.of(1n);
      if (d === 2n && (n === 1n || n === -1n)) { o = X.sqrt(a); return n < 0n ? X.inv(o) : o; }
      if (d !== 1n || n > 60n || n < -60n) throw NO;
      for (let i = 0n; i < (n < 0n ? -n : n); i++) o = X.mul(o, a);
      return n < 0n ? X.inv(o) : o;
    },
    sin(q) { // q: whole number of 15° steps
      q = ((q % 24n) + 24n) % 24n; if (q >= 12n) return X.mul(X.sin(q - 12n), X.of(-1n)); if (q > 6n) q = 12n - q;
      const s6 = X.of(1n, 4n, 6n), s2 = X.of(1n, 4n, 2n);
      return [X.of(0n), X.add(s6, s2, -1n), X.of(1n, 2n), X.of(1n, 2n, 2n), X.of(1n, 2n, 3n), X.add(s6, s2), X.of(1n)][Number(q)];
    },
    trig(nm, a, deg) {
      let q; if (deg) q = X.rat(a); else if (!a.size) q = [0n, 1n]; else if (a.size === 1 && a.has('1|1')) { const z = a.get('1|1'); q = Rn(z[0] * 180n, z[1]); } else throw NO;
      if (q[1] !== 1n || q[0] % 15n !== 0n) throw NO; const k = q[0] / 15n;
      if (nm === 'sin') return X.sin(k); if (nm === 'cos') return X.sin(k + 6n);
      return X.mul(X.sin(k), X.inv(X.sin(k + 6n)));
    },
  };
  function exact(src, o) {
    o = o || {}; const deg = o.deg !== false, mem = o.memX || {};
    try {
      const t = tokenize(src); let p = 0;
      const isO = (v) => t[p] && t[p].k === 'o' && t[p].v === v;
      const whole = (a) => { const [n, d] = X.rat(a); if (d !== 1n || n > 100000n || n < -100000n) throw NO; return Number(n); };
      const expr = () => { let l = term(); while (isO('+') || isO('-')) { const s = t[p++].v === '+' ? 1n : -1n; l = X.add(l, term(), s); } return l; };
      const starts = () => { const x = t[p]; return x && (x.k !== 'o' || x.v === '('); };
      const term = () => { let l = comb(); for (;;) { if (isO('*')) { p++; l = X.mul(l, comb()); } else if (isO('/')) { p++; l = X.mul(l, X.inv(comb())); } else if (starts()) l = X.mul(l, comb()); else return l; } };
      const comb = () => { let l = unary(); while (isO('ᴄ') || isO('ᴘ')) { const n = t[p++].v === 'ᴄ' ? 'ncr' : 'npr', v = fn2(n, whole(l), whole(unary())); if (v > 9e15) throw NO; l = X.of(BigInt(v)); } return l; };
      const unary = () => { if (isO('-')) { p++; return X.mul(unary(), X.of(-1n)); } if (isO('+')) { p++; return unary(); } return power(); };
      const power = () => { const b = post(); if (isO('^')) { p++; return X.pow(b, unary()); } return b; };
      const post = () => { let a = prim(); while (isO('!') || isO('%')) { if (t[p++].v === '%') a = X.mul(a, X.of(1n, 100n)); else { const n = whole(a); if (n < 0 || n > 18) throw NO; a = X.of(BigInt(factorial(n))); } } return a; };
      const args = (n) => { if (!isO('(')) { if (n === 1) return [power()]; throw NO; } p++; const a = [expr()]; while (isO(',')) { p++; a.push(expr()); } if (isO(')')) p++; if (a.length !== n) throw NO; return a; };
      const prim = () => {
        const x = t[p++]; if (!x) throw NO;
        if (x.k === 'n') return X.num(x.v); if (x.k === 'c') return X.of(1n, 1n, 1n, 1);
        if (x.k === 'a') { if (!o.ansX) throw NO; return o.ansX; }
        if (x.k === 'v') { if (x.v === 'e' || mem[x.v] === null) throw NO; return mem[x.v] || X.of(0n); }
        if (x.k === 'o' && x.v === '(') { const a = expr(); if (isO(')')) p++; return a; }
        if (x.k === 'f') {
          if (x.v === 'sqrt') return X.sqrt(args(1)[0]);
          if (/^(sin|cos|tan)$/.test(x.v)) return X.trig(x.v, args(1)[0], deg);
          if (/^(ncr|npr|gcd|lcm)$/.test(x.v)) { const [a, b] = args(2); return X.of(BigInt(fn2(x.v, whole(a), whole(b)))); }
        }
        throw NO;
      };
      const v = expr(); return p < t.length ? null : v;
    } catch (e) { return null; }
  }
  /** Exact value as { n: numerator text, d: denominator text or '', w: parts of a mixed number }. null: too long, show the decimal. */
  function exactParts(v) {
    if (!v) return null; if (!v.size) return { n: '0', d: '' };
    let D = 1n; v.forEach((q) => { D = D / bg(D, q[1]) * q[1]; });
    const e = [...v].map(([k, q]) => { const [r, p] = k.split('|'); return { c: q[0] * (D / q[1]), r: BigInt(r), p: +p }; }).sort((a, b) => a.p - b.p || (a.r < b.r ? -1 : 1));
    if (D > 99999n || e.some((x) => x.p < 0 || x.p > 3 || x.r > 9999n || x.c > 9999999999n || x.c < -9999999999n)) return null;
    if (e[0].c < 0n) { const i = e.findIndex((x) => x.c > 0n); if (i > 0) e.unshift(e.splice(i, 1)[0]); }
    const one = (x) => { const a = x.c < 0n ? -x.c : x.c, u = (x.r > 1n ? '√(' + x.r + ')' : '') + (x.p ? 'π' + (x.p > 1 ? '^' + x.p : '') : ''); return (a === 1n && u ? '' : String(a)) + u; };
    const n = e.map((x, i) => (x.c < 0n ? (i ? ' − ' : '−') : i ? ' + ' : '') + one(x)).join('');
    const o = { n, d: D === 1n ? '' : String(D) };
    if (D > 1n && e.length === 1 && e[0].r === 1n && !e[0].p) { const a = e[0].c < 0n ? -e[0].c : e[0].c; if (a > D) o.w = { s: e[0].c < 0n ? '−' : '', i: String(a / D), n: String(a % D) }; }
    return o;
  }
  /** Degrees, minutes, seconds. */
  function dms(v) {
    const s = v < 0 ? '−' : ''; let t = Math.round(Math.abs(v) * 360000) / 100; const d = Math.floor(t / 3600); t -= d * 3600; const m = Math.floor(t / 60);
    return s + d + '°' + m + '′' + +(t - m * 60).toFixed(2) + '″';
  }
  // ---------- normal and binomial distributions ----------
  function phi(z) { // area to the left of z
    if (z < -38) return 0; if (z > 38) return 1; const a = Math.abs(z); let r;
    if (a < 3) { let t = a, s = a; for (let k = 1; k < 200; k++) { t *= -a * a / (2 * k); const q = t / (2 * k + 1); s += q; if (Math.abs(q) < 1e-17) break; } r = 0.5 - s / Math.sqrt(2 * Math.PI); }
    else { let f = 0; for (let k = 160; k > 0; k--) f = k / (a + f); r = Math.exp(-a * a / 2) / Math.sqrt(2 * Math.PI) / (a + f); }
    return z > 0 ? 1 - r : r;
  }
  function invPhi(p) { if (!(p > 0 && p < 1)) throw new Error('Area must be between 0 and 1'); let a = -39, b = 39; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (phi(m) < p) a = m; else b = m; } return (a + b) / 2; }
  function binom(n, p, x) {
    if (!Number.isInteger(n) || !Number.isInteger(x) || n < 0 || n > 1000 || x < 0 || x > n || p < 0 || p > 1) throw new Error('Check n, p and x');
    const P = (k) => { if (p === 0) return k ? 0 : 1; if (p === 1) return k === n ? 1 : 0; let l = 0; for (let i = 0; i < k; i++) l += Math.log((n - i) / (i + 1)); return Math.exp(l + k * Math.log(p) + (n - k) * Math.log(1 - p)); };
    let c = 0; for (let k = 0; k <= x; k++) c += P(k); return { eq: P(x), le: Math.min(1, c) };
  }
  /** Line y = a + bx and the correlation coefficient r. */
  function regression(xs, ys) {
    const n = xs.length; if (n < 2 || ys.length !== n) throw new Error('Enter the same number of x and y values');
    const S = (f) => xs.reduce((q, x, i) => q + f(x, ys[i]), 0), sx = S((x) => x), sy = S((x, y) => y), sxx = S((x) => x * x), syy = S((x, y) => y * y), sxy = S((x, y) => x * y);
    const Sxx = sxx - sx * sx / n, Syy = syy - sy * sy / n, Sxy = sxy - sx * sy / n;
    if (Math.abs(Sxx) < 1e-14) throw new Error('All x values are the same');
    const b = Sxy / Sxx; return { n, mx: sx / n, my: sy / n, sx, sy, sxx, syy, sxy, Sxx, Syy, Sxy, a: sy / n - b * sx / n, b, r: Syy < 1e-14 ? NaN : Sxy / Math.sqrt(Sxx * Syy) };
  }
  /** ax² + bx + c (sign) 0 */
  function inequality(a, b, c, sg) {
    if (a === 0) throw new Error('a must not be 0');
    const up = a > 0, D = b * b - 4 * a * c, gt = sg === '>' || sg === '≥', eq = sg === '≥' || sg === '≤', lt = eq ? '≤' : '<', mt = eq ? '≥' : '>';
    if (D < 0) return { lines: [up === gt ? 'All values of x' : 'No solution'] };
    const q = quadSolve(a, b, c).lines;
    if (D === 0) { const v = q[0].replace('x = ', '').replace(' (repeated)', ''); return { lines: [up === gt ? (eq ? 'All values of x' : 'All x except x = ' + v) : (eq ? 'x = ' + v : 'No solution')] }; }
    let lo, hi;
    if (q.length === 2 && /^x = /.test(q[1])) { lo = q[0].slice(4); hi = q[1].slice(4); } else { const s = Math.sqrt(D), r1 = (-b - s) / (2 * a), r2 = (-b + s) / (2 * a); lo = fmt(+Math.min(r1, r2).toPrecision(6)); hi = fmt(+Math.max(r1, r2).toPrecision(6)); }
    return { lines: up === gt ? ['x ' + lt + ' ' + lo + '  or  x ' + mt + ' ' + hi] : [lo + ' ' + lt + ' x ' + lt + ' ' + hi] };
  }
  /** Three equations in x, y, z. Rows [a, b, c, d] for ax + by + cz = d */
  function simul3(m) {
    m = m.map((r) => r.slice());
    for (let i = 0; i < 3; i++) {
      let k = i; for (let r = i + 1; r < 3; r++) if (Math.abs(m[r][i]) > Math.abs(m[k][i])) k = r;
      [m[i], m[k]] = [m[k], m[i]]; if (Math.abs(m[i][i]) < 1e-11) throw new Error('No unique solution');
      for (let r = 0; r < 3; r++) if (r !== i) { const q = m[r][i] / m[i][i]; for (let c = i; c < 4; c++) m[r][c] -= q * m[i][c]; }
    }
    return m.map((r, i) => loose(r[3] / r[i]));
  }

  // ---------- polynomials ----------
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = (n) => String(n).split('').map((c) => SUP[c]).join('');
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };

  // return {c:[c0..cd] rational-scaled to integers (Number), scale} or throws
  function polyOf(src, v) {
    v = v || 'x';
    const f = parse(src);
    const F = (x) => { const e = { ans: 0, deg: true }; e[v] = x; return f(e); };
    const MAXD = 6, pts = []; for (let i = 0; i <= MAXD + 1; i++) pts.push(i);
    const ys = pts.map(F);
    // finite differences to find degree
    let d = -1, diff = ys.slice();
    const scale = Math.max(1, ...ys.map(Math.abs));
    for (let k = 0; k <= MAXD + 1; k++) {
      if (diff.every((q) => Math.abs(q) < 1e-9 * scale * (k + 1))) { d = Math.max(0, k - 1); break; }
      diff = diff.slice(1).map((q, i) => q - diff[i]);
    }
    if (d < 0) throw new Error('Not a polynomial');
    // solve Vandermonde (points 0..d)
    const n = d + 1, M = [];
    for (let i = 0; i < n; i++) { const row = []; for (let j = 0; j < n; j++) row.push(Math.pow(i, j)); row.push(ys[i]); M.push(row); }
    for (let i = 0; i < n; i++) {
      let pv = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[pv][i])) pv = r;
      [M[i], M[pv]] = [M[pv], M[i]];
      for (let r = 0; r < n; r++) if (r !== i) { const q = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= q * M[i][c]; }
    }
    let c = M.map((row, i) => row[n] / row[i]);
    // verify at other points
    const chk = [-1.5, 2.5, 8.3, -4, 20.7, -13.3];
    for (const x of chk) {
      const pv = c.reduce((s, cj, j) => s + cj * Math.pow(x, j), 0);
      if (Math.abs(pv - F(x)) > 1e-9 * Math.max(1, Math.abs(pv))) throw new Error('Not a polynomial');
    }
    // make integer by scaling
    let m = 0;
    for (let s = 1; s <= 720; s++) if (c.every((q) => Math.abs(q * s - Math.round(q * s)) < 1e-6 * Math.max(1, s))) { m = s; break; }
    const real = c.slice();
    while (real.length > 1 && Math.abs(real[real.length - 1]) < 1e-9) real.pop();
    if (!m) return { c: real, scale: 1, exact: false };
    c = c.map((q) => Math.round(q * m));
    while (c.length > 1 && c[c.length - 1] === 0) c.pop();
    return { c, scale: m, exact: true, real: real };
  }

  function polyStr(c, v) {
    v = v || 'x';
    let out = '';
    for (let i = c.length - 1; i >= 0; i--) {
      let a = c[i]; if (a === 0 || a === 0n) continue;
      a = Number(a);
      const neg = a < 0, ab = Math.abs(a);
      const co = (ab === 1 && i > 0) ? '' : String(ab);
      const term = i === 0 ? String(ab) : co + v + (i > 1 ? sup(i) : '');
      out += out === '' ? (neg ? '−' : '') + term : (neg ? ' − ' : ' + ') + term;
    }
    return out || '0';
  }

  const divisors = (n) => {
    n = Number(n < 0n ? -n : n); const r = [];
    for (let i = 1; i * i <= n && i <= 1e6; i++) if (n % i === 0) { r.push(i); if (i * i !== n) r.push(n / i); }
    return r.map(BigInt);
  };
  function evalBig(c, p, q) { // q^d f(p/q)
    const d = c.length - 1; let s = 0n;
    for (let i = 0; i <= d; i++) s += c[i] * p ** BigInt(i) * q ** BigInt(d - i);
    return s;
  }
  function divLin(c, p, q) { // divide by (q x - p)
    const d = c.length - 1, b = new Array(d);
    let carry = 0n;
    for (let i = d; i >= 1; i--) {
      const num = c[i] + carry;
      if (num % q !== 0n) return null;
      b[i - 1] = num / q; carry = p * b[i - 1];
    }
    if (c[0] + carry !== 0n) return null;
    return b;
  }
  // factor integer poly (array of Number) -> {k, lin:[{p,q,m}], rest:[BigInt..]}
  function rationalFactor(cNum) {
    let c = cNum.map((x) => BigInt(Math.round(x)));
    const lin = [];
    let k = 0n; // power of x
    while (c.length > 1 && c[0] === 0n) { c = c.slice(1); k++; }
    let guard = 0;
    outer: while (c.length > 2 && guard++ < 40) {
      const P = divisors(c[0]), Q = divisors(c[c.length - 1]);
      for (const q of Q) for (const p0 of P) for (const sg of [1n, -1n]) {
        const p = p0 * sg;
        if (gcd(p, q) !== 1n) continue;
        if (evalBig(c, p, q) === 0n) {
          const nb = divLin(c, p, q);
          if (nb) { lin.push({ p, q }); c = nb; continue outer; }
        }
      }
      break;
    }
    // c.length==2 -> linear remainder (rational root)
    if (c.length === 2) {
      const a = c[1], b0 = c[0]; const g = gcd(a, b0) || 1n;
      lin.push({ p: -b0 / g * (a < 0n ? -1n : 1n), q: (a < 0n ? -a : a) / g });
      c = [a < 0n ? -g : g];
    }
    return { k: Number(k), lin, rest: c };
  }

  function linStr(l, v) {
    v = v || 'x';
    const p = Number(l.p), q = Number(l.q);
    const lead = q === 1 ? v : q + v;
    return p === 0 ? lead : '(' + lead + (p > 0 ? ' − ' + p : ' + ' + (-p)) + ')';
  }
  function factorise(src) {
    const P = polyOf(src, 'x');
    if (!P.exact) throw new Error('Cannot factorise');
    if (P.c.length === 1) return { text: String(P.c[0]), expanded: String(P.c[0]) };
    const g0 = P.c.map((x) => BigInt(x)).reduce((a, b) => gcd(a, b), 0n);
    const R = rationalFactor(P.c);
    const parts = [];
    const counts = new Map();
    if (R.k > 0) counts.set('x', R.k);
    for (const l of R.lin) { const key = linStr(l); counts.set(key, (counts.get(key) || 0) + 1); }
    // constant: leading of P.c sign and content
    let lead = 1n;
    const rest = R.rest.slice();
    let restStr = '';
    if (rest.length === 1) { lead = rest[0]; }
    else {
      const cg = rest.reduce((a, b) => gcd(a, b), 0n);
      const sg = rest[rest.length - 1] < 0n ? -1n : 1n;
      lead = cg * sg;
      const prim = rest.map((x) => x / lead);
      restStr = polyStr(prim.map(Number));
    }
    // fold the content: R.lin factors are primitive, so constant = lead
    let text = '';
    if (lead === -1n) text = '−'; else if (lead !== 1n) text = String(lead);
    for (const [k, n] of counts) text += k.startsWith('(') ? k + (n > 1 ? sup(n) : '') : (n > 1 ? k + sup(n) : k);
    if (restStr) text += '(' + restStr + ')';
    // if every factor is bare x and lead==1 text may be 'x'
    if (P.scale !== 1) text = '(1/' + P.scale + ') × ' + text;
    void g0; void parts;
    return { text, expanded: polyStr(P.c), irreducibleLeft: !!restStr, scale: P.scale };
  }
  function expand(src) {
    const P = polyOf(src, 'x');
    if (P.exact) return polyStr(P.c) + (P.scale !== 1 ? '  (all ÷ ' + P.scale + ')' : '');
    return polyStr(P.c.map((q) => +q.toFixed(6)));
  }

  // ---------- solving ----------
  function simplifySurd(D) { // D positive integer -> [k, m] with sqrt(D)=k*sqrt(m)
    let k = 1, m = D;
    for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
    return [k, m];
  }
  const rtStr = (n) => (n === 1 ? '' : String(n));
  function quadSolve(a, b, c) {
    const D = b * b - 4 * a * c;
    if (D < 0) return { lines: ['No real solutions (discriminant < 0)'], roots: [] };
    const sD = Math.sqrt(D), r1 = (-b + sD) / (2 * a), r2 = (-b - sD) / (2 * a);
    const lines = [];
    if (D === 0 || frac(sD, 1000) || Number.isInteger(sD)) {
      const lo = Math.min(r1, r2), hi = Math.max(r1, r2), R = (v) => { const f = frac(v, 100000); return f ? fracStr(f).replace(/\/1$/, '') : fmt(v); };
      return { lines: D === 0 ? ['x = ' + R(r1) + ' (repeated)'] : ['x = ' + R(lo), 'x = ' + R(hi)], roots: D === 0 ? [r1] : [lo, hi] };
    }
    if (Number.isInteger(D)) {
      const [k, m] = simplifySurd(D);
      let A = -b, B = k, Cc = 2 * a;
      let g = Number(gcd(BigInt(A), gcd(BigInt(B), BigInt(Cc)))); if (g === 0) g = 1;
      A /= g; B /= g; Cc /= g; if (Cc < 0) { A = -A; Cc = -Cc; /* B sign irrelevant with ± */ }
      const num = (A === 0 ? '' : A) + (A === 0 ? '±' : ' ± ') + rtStr(B) + '√' + m;
      lines.push('x = ' + (Cc === 1 ? num.replace(/^(-?\d+) ± /, '$1 ± ') : '(' + num + ')/' + Cc));
      lines.push('x ≈ ' + fmt(r1) + '  or  x ≈ ' + fmt(r2));
    } else lines.push('x ≈ ' + fmt(r1), 'x ≈ ' + fmt(r2));
    return { lines, roots: [r1, r2] };
  }
  function durand(c) { // c[0..d] real, return real roots
    const d = c.length - 1, a = c.map((x) => x / c[d]);
    let z = []; for (let i = 0; i < d; i++) z.push([Math.cos(0.9 + i * 2 * Math.PI / d) * 2, Math.sin(0.9 + i * 2 * Math.PI / d) * 2]);
    const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
    const dv = (p, q) => { const n = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / n, (p[1] * q[0] - p[0] * q[1]) / n]; };
    for (let it = 0; it < 500; it++) {
      for (let i = 0; i < d; i++) {
        let pv = [1, 0]; for (let j = d - 1; j >= 0; j--) pv = [mul(pv, z[i])[0] + a[j], mul(pv, z[i])[1]];
        let den = [1, 0]; for (let j = 0; j < d; j++) if (j !== i) den = mul(den, sub(z[i], z[j]));
        z[i] = sub(z[i], dv(pv, den));
      }
    }
    return z.filter((q) => Math.abs(q[1]) < 1e-7).map((q) => q[0]).sort((x, y) => x - y);
  }
  function numericRoots(F, lo, hi) {
    const roots = [], step = 0.01; let px = lo, pf = null;
    try { pf = F(px); } catch (e) { pf = NaN; }
    for (let x = lo + step; x <= hi + 1e-9; x += step) {
      let fx; try { fx = F(x); } catch (e) { fx = NaN; }
      if (isFinite(pf) && isFinite(fx)) {
        if (fx === 0) roots.push(x);
        else if (pf * fx < 0 && Math.abs(pf - fx) < 1e6) {
          let a = px, b = x, fa = pf;
          for (let i = 0; i < 80; i++) { const m = (a + b) / 2, fm = F(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
          roots.push((a + b) / 2);
        }
      }
      px = x; pf = fx;
    }
    return roots.filter((r, i) => i === 0 || Math.abs(r - roots[i - 1]) > 1e-6).slice(0, 12);
  }

  function solve(src, opts) {
    const nEq = (String(src).match(/=/g) || []).length;
    const eqs = String(src).split(nEq >= 2 ? /[;\n,]/ : /[;\n]/).map((s) => s.trim()).filter(Boolean);
    const toF = (s) => {
      const parts = s.replace(/==/g, '=').split('=');
      if (parts.length > 2) throw new Error('Syntax ERROR');
      const L = parse(parts[0]), R = parts[1] !== undefined ? parse(parts[1]) : () => 0;
      return (e) => L(e) - R(e);
    };
    const ed = (extra) => Object.assign({ ans: (opts && opts.ans) || 0, deg: !(opts && opts.deg === false) }, extra);
    // simultaneous
    if (eqs.length === 2) {
      const f1 = toF(eqs[0]), f2 = toF(eqs[1]);
      const co = (f) => {
        const c0 = f(ed({ x: 0, y: 0 })), a = f(ed({ x: 1, y: 0 })) - c0, b = f(ed({ x: 0, y: 1 })) - c0;
        if (Math.abs(f(ed({ x: 2, y: 3 })) - (c0 + 2 * a + 3 * b)) > 1e-7) throw new Error('Only linear simultaneous equations');
        return [a, b, -c0];
      };
      const [a1, b1, k1] = co(f1), [a2, b2, k2] = co(f2);
      const det = a1 * b2 - a2 * b1;
      if (Math.abs(det) < 1e-12) return { lines: ['No unique solution (parallel or identical lines)'] };
      const x = (k1 * b2 - k2 * b1) / det, y = (a1 * k2 - a2 * k1) / det;
      const sf = (v) => { const f = frac(v); return fmt(v) + (f ? '  =  ' + fracStr(f) : ''); };
      return { lines: ['x = ' + sf(x), 'y = ' + sf(y)], vals: [x, y] };
    }
    if (eqs.length !== 1) throw new Error('Enter one equation, or two separated by ;');
    const f = toF(eqs[0]);
    // polynomial?
    let P = null;
    try { P = polyOf(eqs[0].includes('=') ? eqs[0].split('=')[0] + '-(' + eqs[0].split('=')[1] + ')' : eqs[0], 'x'); } catch (e) { P = null; }
    if (P && P.c.length > 1) {
      if (P.exact) {
        const R = rationalFactor(P.c);
        const roots = [], lines = [];
        const seen = new Set();
        if (R.k > 0) { roots.push(0); lines.push('x = 0' + (R.k > 1 ? ' (repeated)' : '')); }
        for (const l of R.lin) {
          const key = l.p + '/' + l.q; if (seen.has(key)) continue; seen.add(key);
          const v = Number(l.p) / Number(l.q); roots.push(v);
          const rep = R.lin.filter((z) => z.p === l.p && z.q === l.q).length > 1 ? ' (repeated)' : '';
          lines.push('x = ' + (Number(l.q) === 1 ? Number(l.p) : Number(l.p) + '/' + Number(l.q)) + (Number(l.q) !== 1 ? '  = ' + fmt(v) : '') + rep);
        }
        if (R.rest.length === 3) { const q = quadSolve(Number(R.rest[2]), Number(R.rest[1]), Number(R.rest[0])); if (q.roots.length === 0 && !roots.length) lines.push(...q.lines); else { lines.push(...q.lines.filter((l) => !/^No real/.test(l))); roots.push(...q.roots); } }
        else if (R.rest.length > 3) { const rr = durand(R.rest.map(Number)); rr.forEach((v) => { roots.push(v); lines.push('x ≈ ' + fmt(v)); }); }
        if (!lines.length) lines.push('No real solutions');
        return { lines, roots };
      }
      const rr = P.c.length <= 3 ? [] : durand(P.c);
      if (P.c.length === 3) return quadSolve(P.c[2], P.c[1], P.c[0]);
      return { lines: rr.length ? rr.map((v) => 'x ≈ ' + fmt(v)) : ['No real solutions'], roots: rr };
    }
    if (P && P.c.length === 1) return { lines: [Math.abs(P.c[0]) < 1e-9 ? 'All values of x satisfy this' : 'No solution'] };
    const rt = numericRoots((x) => f(ed({ x })), -50, 50);
    return { lines: rt.length ? rt.map((v) => 'x ≈ ' + fmt(+v.toFixed(9))) : ['No solution found for −50 ≤ x ≤ 50'], roots: rt, numeric: true };
  }

  // ---------- statistics ----------
  function parseList(s) {
    const t = String(s).replace(/[;\n]/g, ',').split(/[,\s]+/).filter(Boolean);
    return t.map((q) => { const v = calc(q); return v; });
  }
  function stats(xs, fs) {
    if (!xs.length) throw new Error('No data');
    if (fs && fs.length && fs.length !== xs.length) throw new Error('Data and frequency lists must be the same length');
    const f = fs && fs.length ? fs : xs.map(() => 1);
    if (f.some((q) => q < 0 || !Number.isInteger(q))) throw new Error('Frequencies must be whole numbers ≥ 0');
    const pairs = xs.map((x, i) => [x, f[i]]).sort((a, b) => a[0] - b[0]);
    const n = pairs.reduce((s, p) => s + p[1], 0);
    if (n === 0) throw new Error('No data');
    const sx = pairs.reduce((s, p) => s + p[0] * p[1], 0), sx2 = pairs.reduce((s, p) => s + p[0] * p[0] * p[1], 0);
    const mean = sx / n;
    const at = (k) => { let c = 0; for (const [x, q] of pairs) { c += q; if (c >= k) return x; } }; // k-th (1-based) value
    const med = (lo, hi) => { const m = lo + hi; return (m % 2 === 0) ? at(m / 2) : (at((m - 1) / 2) + at((m + 1) / 2)) / 2; };
    // median of 1..n via positions
    const posMed = (a, b) => { const len = b - a + 1, mid = a + (len - 1) / 2; return Number.isInteger(mid) ? at(mid) : (at(Math.floor(mid)) + at(Math.ceil(mid))) / 2; };
    void med;
    const median = posMed(1, n);
    const half = Math.floor(n / 2);
    const q1 = n > 1 ? posMed(1, half) : median;
    const q3 = n > 1 ? posMed(n - half + 1, n) : median;
    const pop = Math.sqrt(Math.max(0, sx2 / n - mean * mean));
    const samp = n > 1 ? Math.sqrt(Math.max(0, (sx2 - n * mean * mean) / (n - 1))) : NaN;
    const Sxx = sx2 - n * mean * mean;
    return {
      n, sum: sx, sumSq: sx2, mean, median, q1, q3, min: pairs[0][0], max: pairs[pairs.length - 1][0],
      range: pairs[pairs.length - 1][0] - pairs[0][0], iqr: q3 - q1, popSD: pop, sampSD: samp, Sxx,
      popVar: pop * pop, sampVar: samp * samp,
    };
  }

  function termStr(num, den, k, v) {
    v = v || 'x';
    let n = BigInt(num), d = BigInt(den); if (n === 0n) return null;
    const g = gcd(n, d); n /= g; d /= g; if (d < 0n) { n = -n; d = -d; }
    const neg = n < 0n; if (neg) n = -n;
    const xs = k === 0 ? '' : v + (k > 1 ? sup(k) : '');
    let body;
    if (k === 0) body = d === 1n ? String(n) : n + '/' + d;
    else if (d === 1n) body = (n === 1n ? '' : String(n)) + xs;
    else body = (n === 1n ? '' : String(n)) + xs + '/' + d;
    return { neg, body };
  }
  function joinTerms(ts) {
    let out = '';
    ts.filter(Boolean).forEach((t, i) => { out += i === 0 ? (t.neg ? '−' : '') + t.body : (t.neg ? ' − ' : ' + ') + t.body; });
    return out || '0';
  }
  function derivative(src, x0txt, opts) {
    if (!x0txt || !x0txt.trim()) throw new Error('Enter the value of x');
    const f = parse(src), x0 = calc(x0txt, opts), dg = !(opts && opts.deg === false);
    const v = numDiff((t) => f({ x: t, ans: 0, deg: dg }), x0);
    return { value: v, lines: ['d/dx f(x) at x = ' + fmt(x0), '= ' + fmt(v)] };
  }
  function integral(src, loTxt, hiTxt, opts) {
    if (!loTxt || !loTxt.trim() || !hiTxt || !hiTxt.trim()) throw new Error('Enter the lower and upper limits');
    const f = parse(src), a = calc(loTxt, opts), b = calc(hiTxt, opts), dg = !(opts && opts.deg === false);
    const v = numInt((t) => f({ x: t, ans: 0, deg: dg }), a, b);
    return { value: v, lines: ['∫ f(x) dx from ' + fmt(a) + ' to ' + fmt(b), '= ' + fmt(v)] };
  }
  function primeFactors(n) {
    if (!Number.isInteger(n) || n < 2 || n > 1e12) throw new Error('Enter a whole number from 2 to 10^12');
    const out = []; let m = n;
    for (let p = 2; p * p <= m; p += p === 2 ? 1 : 2) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) out.push([p, e]); }
    if (m > 1) out.push([m, 1]);
    if (out.length === 1 && out[0][1] === 1) return { text: n + ' is a prime number', factors: out };
    return { text: n + ' = ' + out.map(([p, e]) => p + (e > 1 ? sup(e) : '')).join(' × '), factors: out };
  }
  const rat = (v) => { const f = frac(v, 100000); return f ? (f.d === 1 ? String(f.n) : f.n + '/' + f.d) : fmt(v); };
  function quad(aT, bT, cT, opts) {
    const a = calc(aT, opts), b = calc(bT, opts), c = calc(cT, opts);
    if (a === 0) throw new Error('a must not be 0');
    const lines = [];
    lines.push(polyStr([c, b, a]) + ' = 0');
    const D = b * b - 4 * a * c;
    if (D >= 0) {
      const q = quadSolve(a, b, c); let ql = q.lines.slice();
      if (q.roots.length === 2 && /^x = /.test(ql[0]) && /^x = /.test(ql[1]) && !/±/.test(ql[0])) ql = ['x₁ = ' + ql[0].slice(4), 'x₂ = ' + ql[1].slice(4)];
      else if (q.roots.length === 1) ql = ['x₁ = x₂ = ' + ql[0].slice(4).replace(' (repeated)', '')];
      lines.push(...ql);
    } else { const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * Math.abs(a)); lines.push('x₁ = ' + fmt(re) + ' + ' + fmt(im) + 'i', 'x₂ = ' + fmt(re) + ' − ' + fmt(im) + 'i'); }
    if (opts && opts.rootsOnly) return { lines: lines.slice(1) };
    lines.push('Δ = b²−4ac = ' + fmt(D));
    // factorise via scaling to integers
    const fa = frac(a, 1000), fb = frac(b, 1000), fc = frac(c, 1000);
    let fac = null;
    if ((fa || Number.isInteger(a)) && (fb || Number.isInteger(b)) && (fc || Number.isInteger(c))) {
      const dn = [a, b, c].map((q) => { const f = frac(q, 1000); return f ? f.d : 1; });
      const L = dn.reduce((x, y) => x * y / Number(gcd(BigInt(x), BigInt(y))), 1);
      const ic = [c, b, a].map((q) => Math.round(q * L));
      try { fac = factorise(polyStr(ic).replace(/−/g, '-').replace(/[²]/g, '^2')); } catch (e) { fac = null; }
      if (fac && L !== 1) fac.text = '(1/' + L + ') × ' + fac.text.replace(/^\(1\/\d+\) × /, '');
    }
    if (fac && !fac.irreducibleLeft) lines.push('Factorised: ' + fac.text);
    else lines.push('Does not factorise over the integers' + (D < 0 ? ' (no real roots)' : ''));
    const h = -b / (2 * a), k = c - b * b / (4 * a);
    lines.push('Turning point: (' + rat(h) + ', ' + rat(k) + ')');
    const ac = a === 1 ? '' : a === -1 ? '−' : (Number.isInteger(a) ? rat(a) : '(' + rat(a) + ')'), inner = h === 0 ? 'x' : '(x ' + (h < 0 ? '+ ' + rat(-h) : '− ' + rat(h)) + ')';
    lines.push('Completed square: ' + ac + (h === 0 ? 'x²' : inner + '²') + (k === 0 ? '' : k < 0 ? ' − ' + rat(-k) : ' + ' + rat(k)));
    lines.push('y-intercept: ' + fmt(c));
    return { lines };
  }


  // ---------- complex numbers (CMPLX mode) ----------
  const cAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cMul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cDiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; if (d === 0) throw new Error('Math ERROR'); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cAbs = (a) => Math.hypot(a[0], a[1]);
  const cArgR = (a) => Math.atan2(a[1], a[0]);
  const cExp = (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; };
  const cLn = (a) => { if (a[0] === 0 && a[1] === 0) throw new Error('Math ERROR'); return [Math.log(cAbs(a)), cArgR(a)]; };
  function cPow(a, b) {
    if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 64) {
      let n = Math.abs(b[0]), r = [1, 0], base = a;
      while (n) { if (n & 1) r = cMul(r, base); base = cMul(base, base); n >>= 1; }
      return b[0] < 0 ? cDiv([1, 0], r) : r;
    }
    if (a[0] === 0 && a[1] === 0) { if (b[0] > 0) return [0, 0]; throw new Error('Math ERROR'); }
    return cExp(cMul(b, cLn(a)));
  }
  function cSqrt(a) { const r = cAbs(a), t = cArgR(a) / 2, s = Math.sqrt(r); return [s * Math.cos(t), s * Math.sin(t)]; }
  function ccalc(src, opts) {
    const t = tokenize(src); let p = 0; const D = !(opts && opts.deg === false);
    const isO = (v) => t[p] && t[p].k === 'o' && t[p].v === v;
    const starts = () => { const x = t[p]; return x && (x.k === 'n' || x.k === 'f' || x.k === 'c' || x.k === 'a' || x.k === 'v' || (x.k === 'o' && x.v === '(')); };
    function expr() { let l = term(); while (isO('+') || isO('-')) { const op = t[p++].v, r = term(); l = op === '+' ? cAdd(l, r) : cSub(l, r); } return l; }
    function term() {
      let l = unary();
      for (;;) {
        if (isO('*') || isO('/')) { const op = t[p++].v, r = unary(); l = op === '*' ? cMul(l, r) : cDiv(l, r); }
        else if (starts()) l = cMul(l, unary());
        else break;
      }
      return l;
    }
    function unary() { if (isO('-')) { p++; const a = unary(); return [-a[0] + 0, -a[1] + 0]; } if (isO('+')) { p++; return unary(); } return power(); }
    function power() { const b = primary(); if (isO('^')) { p++; return cPow(b, unary()); } return b; }
    function primary() {
      const x = t[p]; if (!x) throw new Error('Syntax ERROR');
      if (x.k === 'n') { p++; return [x.v, 0]; }
      if (x.k === 'c') { p++; return [Math.PI, 0]; }
      if (x.k === 'a') { p++; return (opts && opts.ansC) || [0, 0]; }
      if (x.k === 'v') { p++; if (x.v === 'i') return [0, 1]; if (x.v === 'e') return [Math.E, 0]; throw new Error('Variable ERROR'); }
      if (x.k === 'o' && x.v === '(') { p++; const a = expr(); if (isO(')')) p++; return a; }
      if (x.k === 'f') {
        p++; const nm = x.v; let a;
        if (isO('(')) { p++; a = expr(); if (isO(')')) p++; } else a = power();
        switch (nm) {
          case 'abs': return [cAbs(a), 0];
          case 'arg': return [D ? cArgR(a) * 180 / Math.PI : cArgR(a), 0];
          case 'conj': return [a[0], -a[1]];
          case 're': return [a[0], 0]; case 'im': return [a[1], 0];
          case 'sqrt': return cSqrt(a); case 'exp': return cExp(a); case 'ln': return cLn(a);
          case 'log': return cDiv(cLn(a), [Math.LN10, 0]);
          default: throw new Error('Not available in CMPLX');
        }
      }
      throw new Error('Syntax ERROR');
    }
    const r = expr(); if (p < t.length) throw new Error('Syntax ERROR');
    const cl = (v) => (Math.abs(v) < 1e-12 * Math.max(1, Math.abs(r[0]), Math.abs(r[1])) ? 0 : v);
    return [cl(r[0]), cl(r[1])];
  }
  function cFmt(z, f) {
    f = f || fmt; const a = z[0], b = z[1];
    const bs = Math.abs(b) === 1 ? '' : f(Math.abs(b));
    if (b === 0) return f(a);
    if (a === 0) return (b < 0 ? '−' : '') + bs + 'i';
    return f(a) + (b < 0 ? ' − ' : ' + ') + bs + 'i';
  }
  function cPolar(z, deg, f) {
    f = f || fmt; const r = cAbs(z); let th = cArgR(z); if (deg !== false) th = th * 180 / Math.PI;
    if (Math.abs(th) < 1e-10) th = 0;
    return f(r) + '∠' + f(th) + (deg !== false ? '°' : '');
  }

  root.APCalc = { exact, exactParts, dms, phi, invPhi, binom, regression, inequality, simul3, ccalc, cFmt, cPolar, primeFactors, derivative, integral, quad, numDiff, numInt, calc, parse, fmt, frac, fracStr, polyOf, factorise, expand, solve, stats, parseList, polyStr };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.APCalc;
})(typeof window !== 'undefined' ? window : globalThis);
/* A+ calculator, the part on the screen. It works the way a school scientific calculator works: fractions, roots and powers are typed
   and answered as they are written, S⇔D changes the answer, SHIFT gives the gold functions, MODE opens equations, statistics and the rest.
   The menus are in English on JOMATH too, as on a real calculator. */
(function () {
  if (typeof document === 'undefined') return;
  const C = window.APCalc, AR = false, L = (en, ar) => (AR ? ar : en);
  const css = `
#apc-fab{position:fixed;right:16px;bottom:16px;z-index:99990;width:58px;height:58px;border-radius:18px;border:0;cursor:pointer;background:#1D56B0;color:#fff;font:800 15px/1 system-ui,sans-serif;box-shadow:0 5px 16px rgba(15,30,61,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#apc-fab small{font-size:9px;font-weight:700;letter-spacing:.5px;color:#FFD65C}
#apc{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 100px);overflow-y:auto;overscroll-behavior:contain;z-index:99991;width:min(96vw,372px);background:#F4F6FB;border-radius:20px;border:1px solid #B9C5DE;box-shadow:0 16px 44px rgba(15,30,61,.35);font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#16235A;display:none;user-select:none;-webkit-user-select:none;touch-action:manipulation;direction:ltr}
#apc.open{display:block;animation:apcin .16s ease-out}@keyframes apcin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#apc.in{position:static;width:100%;max-height:none;border:0;border-radius:0 0 16px 16px;box-shadow:none;animation:none}#apc.in .hd{display:none}#apc button{min-height:0}#apc.in .foot{border:0;margin:0}.tcalc{padding:0!important}#apc.in .scr{margin-top:12px}
#apc .hd{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 4px 16px;cursor:move;touch-action:none;font-weight:800;font-size:15px}
#apc .xbtn{width:44px;height:40px;border:0;background:none;color:#16235A;font-size:17px;cursor:pointer}
#apc .scr{margin:0 12px 10px;background:#fff;border:2px solid #16235A;border-radius:12px;padding:6px 12px 8px;height:150px;display:flex;flex-direction:column;position:relative;overflow:hidden}
#apc .chips{display:flex;gap:6px;font-size:11px;font-weight:700;align-items:center;min-height:20px}#apc .chips button{background:#E3EAF8;color:#16235A;border:0;border-radius:5px;padding:2px 7px;font:inherit;cursor:pointer}#apc .chips .sh{background:#F2C230}#apc .chips .md{margin-left:auto;color:#4A5A86}
#apc .lb{font-size:13px;font-weight:600;color:#4A5A86;margin-top:3px;line-height:1.25}#apc[data-ar] .lb,#apc[data-ar] .mi{direction:rtl;text-align:right}
#apc .ed,#apc .hist{font:500 21px/1.3 Cambria,"STIX Two Math","Times New Roman",serif;white-space:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:3px 0}#apc .ed{flex:none;min-height:36px;outline:0;cursor:text}#apc .hist{font-size:16px;color:#4A5A86;flex:none;padding:0}#apc .hist:empty{display:none}
#apc .ed::-webkit-scrollbar{display:none}#apc .ph{color:#8A97B8;font-size:16px}
#apc .cur{display:inline-block;width:2px;height:1.1em;background:#1D56B0;vertical-align:text-bottom;margin:0 -1px;animation:apcb 1s steps(1) infinite}@keyframes apcb{50%{opacity:0}}
#apc .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 3px;line-height:1.15}#apc .fr .n{border-bottom:1.500px solid currentColor;padding:0 4px 1px;min-width:10px}#apc .fr .d{padding:1px 4px 0;min-width:10px}
#apc .sp{font-size:.68em;vertical-align:.55em;line-height:0}#apc .sb{font-size:.68em;vertical-align:-.35em;line-height:0}#apc .rad{border-top:1.500px solid currentColor;padding:0 2px;margin-left:-1px}
#apc .lim{display:inline-flex;flex-direction:column;vertical-align:middle;font-size:.62em;line-height:1.15;margin:0 2px;text-align:left}#apc .lim.c{text-align:center;align-items:center}#apc .big1{font-size:1.45em;line-height:1;vertical-align:middle}
#apc .scr.res .ed{height:0;min-height:0;padding:0;overflow:hidden}#apc .scr.res .hist{font-size:19px;padding-top:4px}#apc .scr.mn .chips{display:none}#apc .scr.mn .out{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:0 6px}#apc .scr.mn .out.one{grid-template-columns:1fr}
#apc .bx{display:inline-block;width:.6em;height:.85em;border:1.500px dashed #7F93BF;vertical-align:middle;margin:0 1px}
#apc .out{margin-top:auto;text-align:right;font:600 28px/1.2 Cambria,"STIX Two Math","Times New Roman",serif;overflow:auto;min-height:0;scrollbar-width:thin}#apc .out .fr{font-size:.82em}
#apc .out.list{margin-top:4px;text-align:left;font-size:18px;line-height:1.5;flex:1}#apc .out.err{color:#B3121F;font:700 17px/1.3 system-ui}
#apc .mi{display:block;width:100%;border:0;background:none;text-align:left;font:600 14.500px/1.25 system-ui;color:#16235A;padding:5px 4px;border-radius:7px;cursor:pointer}#apc .mi:hover{background:#E3EAF8}#apc .mi b{display:inline-block;min-width:20px;color:#1D56B0}
#apc table{border-collapse:collapse;width:100%;font-size:16px}#apc td,#apc th{padding:3px 8px;border-bottom:1px solid #D6DEEE;text-align:right}#apc th{position:sticky;top:0;background:#E3EAF8}
#apc .keys{padding:0 12px 10px;display:grid;gap:6px}#apc .row{display:grid;gap:6px}#apc .r5{grid-template-columns:repeat(5,1fr)}#apc .r6{grid-template-columns:repeat(6,1fr)}#apc .top{grid-template-columns:1fr 1fr 2.100fr 1fr 1fr}
#apc .k{border:1px solid #C3CEE4;border-bottom-width:3px;border-radius:9px;height:42px;padding:0;background:#fff;color:#16235A;font:600 14.500px/1 system-ui;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;overflow:hidden}
#apc .k:active{border-bottom-width:1px;transform:translateY(2px)}#apc .k i{font:600 10.500px/1 system-ui;color:#8A5A00;white-space:nowrap}
#apc .shifted .k i{background:#F2C230;color:#16235A;border-radius:4px;padding:1px 5px}
#apc .k.fn{background:#22336F;border-color:#16235A;color:#fff}#apc .k.fn i{color:#FFD65C}#apc .shifted .k.fn i{color:#16235A}
#apc .k.num{font-size:20px;height:44px}#apc .k.op{font-size:20px;height:44px;background:#E3EAF8}#apc .k.del{height:44px;background:#FBE3E0;border-color:#E9B4AE;color:#8E1B12}#apc .k.eq{height:44px;background:#1D56B0;border-color:#123B7D;color:#fff;font-size:22px}
#apc .k.ctl{height:40px;font-size:12px;background:#E3EAF8}#apc .k.on{background:#F2C230;border-color:#B98E10}
#apc .dp{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}#apc .dp .k{height:40px;font-size:14px;background:#E3EAF8}
#apc .foot{font-size:12px;text-align:center;color:#4A5A86;padding:0 12px 12px}
@media(max-height:760px){#apc .k,#apc .k.ctl,#apc .dp .k{height:34px}#apc .k.num,#apc .k.op,#apc .k.del,#apc .k.eq{height:38px}#apc .scr{height:126px;margin-bottom:8px}#apc .keys{gap:5px}#apc .foot{display:none}}
@media(max-width:480px) and (min-height:761px){#apc .k{height:39px}#apc .k.num,#apc .k.op,#apc .k.del,#apc .k.eq{height:42px}}
@media(max-width:480px){#apc{right:2vw;bottom:calc(72px + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 84px)}}
`;
  const st = document.createElement('style'); st.textContent = css.replace(/(\d)\.(\d)00(px|fr)/g, '$1.$2$3'); document.head.appendChild(st);

  // ----- state -----
  let cur = 'comp', scr = 'input', deg = true, exactOn = true, mixed = false, asDms = false, shift = false;
  let last = null, ansC = [0, 0], menu = null, wiz = null, fresh = false, hIdx = 0, buf = '', pos = 0, ph = '';
  const hist = [], mem = {}, memX = {}; 'abcdfxym'.split('').forEach((k) => { mem[k] = 0; memX[k] = new Map(); });
  const root = document.createElement('div'); root.id = 'apc'; if (AR) root.dataset.ar = 1;
  const fab = document.createElement('button'); fab.id = 'apc-fab'; fab.type = 'button'; fab.innerHTML = 'A+<small>CALC</small>'; fab.setAttribute('aria-label', L('Open calculator', 'افتح الآلة الحاسبة'));
  root.innerHTML = `<div class="hd"><span>${L('A+ calculator', 'الآلة الحاسبة')}</span><button type="button" class="xbtn" aria-label="${L('Close', 'إغلاق')}">✕</button></div>
  <div class="scr"><div class="chips"><button type="button" data-c="deg"></button><button type="button" data-c="ex"></button><span class="sh" hidden>&nbsp;S&nbsp;</span><span class="mm" hidden>M</span><span class="md"></span></div>
    <div class="lb"></div><div class="ed" tabindex="0" role="textbox" aria-label="${L('What you type', 'ما تكتبه')}"></div><div class="hist"></div><div class="out" role="status"></div></div>
  <div class="keys"></div><div class="foot">${L('For practice. Use your own approved calculator in the exam.', 'للتدريب. في الامتحان استعمل آلتك المسموح بها.')}</div>`;
  const host = window.APCALC_HOST || null; if (host) { root.className = 'open in'; host.appendChild(root); } else { document.body.appendChild(root); document.body.appendChild(fab); }
  let box = null; const $ = (q) => root.querySelector(q), ed = $('.ed'), out = $('.out'), histEl = $('.hist'), keys = $('.keys'), lb = $('.lb'), touch = 'ontouchstart' in window;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ----- what is typed: a line of text, drawn with real fractions, powers, roots, integrals -----
  const NAMES = 'asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|logb|log|ln|exp|cbrt|abs|root|integ|diff|sum|gcd|lcm|conj|arg|re|im';
  const SHOW = { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', cbrt: '∛', gcd: 'GCD', lcm: 'LCM', conj: 'Conj', arg: 'Arg', re: 'Re', im: 'Im', abs: 'Abs', exp: 'e^' };
  const TMPL = { logb: 2, root: 2, integ: 3, diff: 2, sum: 3 };
  const close = (s, i) => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && --d === 0) return j; } return -1; };
  const openOf = (s, j) => { let d = 0; for (let i = j; i >= 0; i--) { if (s[i] === ')') d++; else if (s[i] === '(' && --d === 0) return i; } return -1; };
  function argsOf(s, i, j) { const o = []; let a = i + 1, d = 0; for (let k = i + 1; k < j; k++) { if (s[k] === '(') d++; else if (s[k] === ')') d--; else if (s[k] === ',' && !d) { o.push([a, k]); a = k + 1; } } o.push([a, j]); return o; }
  function draw(str, cp) {
    let used = false;
    const mark = (k) => { if (!used && cp === k) { used = true; return '<span class="cur"></span>'; } return ''; };
    const part = (a, b) => range(a, b) || '<span class="bx"></span>';
    function range(a, b) {
      let h = '', i = a;
      while (i < b) {
        h += mark(i); const c = str[i], rest = str.slice(i, b), nm = new RegExp('^(' + NAMES + ')\\(').exec(rest);
        if (nm) {
          const n = nm[1], o = i + n.length, j = close(str, o), A = j > 0 && j < b && TMPL[n] ? argsOf(str, o, j) : null;
          if (A && A.length === TMPL[n]) {
            const P = A.map(([x, y]) => () => part(x, y));
            // the pieces are drawn in the order they are typed, so the cursor is found
            const p = P.map((f) => f());
            h += n === 'logb' ? `log<span class="sb">${p[0]}</span>(${p[1]})` : n === 'root' ? `<span class="sp">${p[0]}</span>√<span class="rad">${p[1]}</span>`
              : n === 'integ' ? `<span class="big1">∫</span><span class="lim"><span>${p[2]}</span><span>${p[1]}</span></span>${p[0]} d<i>x</i>` : n === 'sum' ? `<span class="lim c"><span>${p[2]}</span><span class="big1">Σ</span><span>x=${p[1]}</span></span>(${p[0]})`
                : `<span class="fr"><span class="n">d</span><span class="d">d<i>x</i></span></span>(${p[0]})<span class="sb">x=${p[1]}</span>`;
            i = j + 1; continue;
          }
          h += (SHOW[n] || n) + '('; i = o + 1; continue;
        }
        if (/^(Ans|Ran)/.test(rest)) { h += rest.slice(0, 3) + (rest[0] === 'R' ? '#' : ''); i += 3; continue; }
        if (c === '(') {
          const j = close(str, i);
          if (j > 0 && j < b && str[j + 1] === '/' && str[j + 2] === '(') { const k = close(str, j + 2); if (k > 0 && k < b) { const n = part(i + 1, j), d = part(j + 3, k); h += `<span class="fr"><span class="n">${n}</span><span class="d">${d}</span></span>`; i = k + 1; continue; } }
        }
        if ((c === '^' || c === '√') && str[i + 1] === '(') { const j = close(str, i + 1); if (j > 0 && j < b) { const q = part(i + 2, j); h += c === '^' ? `<span class="sp">${q}</span>` : `√<span class="rad">${q}</span>`; i = j + 1; continue; } }
        if (c === '^') { const m = /^\^(-?\d+)/.exec(rest); if (m && !(cp > i && cp < i + m[0].length)) { h += `<span class="sp">${m[1].replace('-', '−')}</span>`; i += m[0].length; continue; } }
        h += c === '*' ? '×' : c === '/' ? '÷' : c === '-' ? '−' : c === 'ᴄ' ? '<b>C</b>' : c === 'ᴘ' ? '<b>P</b>' : /[xy]/.test(c) ? `<i>${c}</i>` : esc(c); i++;
      }
      return h + mark(b);
    }
    return range(0, str.length);
  }
  function stops() { // places where the cursor may stand
    const no = new Set(), add = (re, f) => { let m; while ((m = re.exec(buf))) { f(m); re.lastIndex = m.index + 1; } };
    add(new RegExp('(?:' + NAMES + ')\\(', 'g'), (m) => { if (!no.has(m.index)) for (let k = 1; k < m[0].length; k++) no.add(m.index + k); });
    add(/Ans|Ran/g, (m) => { no.add(m.index + 1); no.add(m.index + 2); }); add(/\)\/\(/g, (m) => { no.add(m.index + 1); no.add(m.index + 2); }); add(/[\^√]\(/g, (m) => no.add(m.index + 1));
    return (p) => p >= 0 && p <= buf.length && !no.has(p);
  }
  function show() {
    if (box) look();
    ed.innerHTML = buf === '' ? '<span class="cur"></span><span class="ph">' + esc(ph) + '</span>' : draw(buf, pos);
    const c = ed.querySelector('.cur'); if (c) { const l = c.getBoundingClientRect().left - ed.getBoundingClientRect().left + ed.scrollLeft; if (l > ed.scrollLeft + ed.clientWidth - 24) ed.scrollLeft = l - ed.clientWidth + 24; else if (l < ed.scrollLeft) ed.scrollLeft = Math.max(0, l - 24); }
  }
  const set = (v, p) => { buf = v; pos = p === undefined ? v.length : p; show(); };
  const cut = (a, b, t, p) => set(buf.slice(0, a) + (t || '') + buf.slice(b), p === undefined ? a + (t || '').length : p);
  const calcLike = () => (cur === 'comp' || cur === 'cmplx') && !wiz;
  const ready = () => { if (scr === 'menu') return false; if (scr === 'result') { if (wiz) return false; scr = 'input'; } if (fresh) { fresh = false; buf = ''; pos = 0; } if (calcLike()) { out.textContent = ''; out.className = 'out'; histEl.innerHTML = ''; } return true; };
  function insert(t) {
    if (!ready()) return;
    if (calcLike() && last && buf === '' && /^[+−\-×÷*/^!%ᴄᴘ]/.test(t) && t !== '-') t = 'Ans' + t;
    cut(pos, pos, t);
  }
  function tmpl(k) {
    if (!ready()) return;
    if (k === 'frac') { const m = /(\d+(?:\.\d+)?|[πxyABCDFM])$/.exec(buf.slice(0, pos)); if (m) { const a = pos - m[0].length; cut(a, pos, '(' + m[0] + ')/()', a + m[0].length + 4); } else cut(pos, pos, '()/()', pos + 1); return; }
    if (k === 'pow') { if (buf === '' && last && calcLike()) { set('Ans^()', 5); return; } cut(pos, pos, '^()', pos + 2); return; }
    if (k === 'sqrt') { cut(pos, pos, '√()', pos + 2); return; }
    cut(pos, pos, k + '(' + ','.repeat(TMPL[k] - 1) + ')', pos + k.length + 1);
  }
  function wrapper(o) { // what the "(" at o belongs to
    if (buf[o - 1] === '^' || buf[o - 1] === '√') return { a: o - 1, k: 'unit' };
    if (buf[o - 1] === '/' && buf[o - 2] === ')') return { a: openOf(buf, o - 2), k: 'den' };
    const j = close(buf, o); if (j > 0 && buf[j + 1] === '/' && buf[j + 2] === '(') return { a: o, k: 'num' };
    const m = new RegExp('(' + NAMES + ')$').exec(buf.slice(0, o)); if (m) return { a: o - m[0].length, k: TMPL[m[0]] ? 'tmpl' : 'fn' };
    return { a: o, k: '' };
  }
  function del() {
    if (scr !== 'input') return; if (fresh) { fresh = false; if (wiz) { set(''); return; } } if (!pos) return;
    const c = buf[pos - 1];
    if (c === '(') {
      const o = pos - 1, w = wrapper(o), j = close(buf, o);
      if (w.k === 'den') { const e = close(buf, o); if (buf.slice(w.a, e + 1) === '()/()') cut(w.a, e + 1); else { pos = o - 2; show(); } return; }
      if (w.k === 'num') { const e = close(buf, j + 2); if (buf.slice(o, e + 1) === '()/()') cut(o, e + 1); else if (j === o + 1) { const d = buf.slice(j + 3, e); cut(o, e + 1, d, o); } return; }
      if (w.k === 'unit' && j > 0) { const t = buf.slice(o + 1, j); cut(w.a, j + 1, t, w.a); return; }
      if (w.k === 'tmpl' && j > 0) { if (/^,*$/.test(buf.slice(o + 1, j))) cut(w.a, j + 1); else { pos = w.a; show(); } return; }
      cut(w.a, pos); return;
    }
    if (c === ')') { const o = openOf(buf, pos - 1); if (o >= 0 && /unit|den|num|tmpl/.test(wrapper(o).k)) { pos--; show(); return; } }
    if (c === ',') { let d = 0, o = pos - 2; for (; o >= 0; o--) { if (buf[o] === ')') d++; else if (buf[o] === '(' && d-- === 0) break; } if (o >= 0 && wrapper(o).k === 'tmpl') { pos--; show(); return; } }
    cut(/(Ans|Ran)$/.test(buf.slice(0, pos)) ? pos - 3 : pos - 1, pos);
  }
  function move(d) { if (scr !== 'input') return; fresh = false; if (buf === '' && calcLike() && hist.length) { histEl.innerHTML = ''; out.textContent = ''; set(hist[hist.length - 1], d > 0 ? 0 : undefined); return; } const ok = stops(); let p = pos + d; while (p > 0 && p < buf.length && !ok(p)) p += d; pos = Math.max(0, Math.min(buf.length, p)); show(); }
  function vert(d) {
    if (scr === 'result' || scr === 'menu') { out.scrollTop += d * 44; return; }
    if (wiz) { const n = wiz.i + d; if (n < 0 || n >= wiz.f.length) return; wiz.v[wiz.f[wiz.i][0]] = buf; wiz.i = n; ask(); return; }
    if (cur === 'comp') { const n = hIdx + d; if (n < 0 || n > hist.length) return; hIdx = n; out.textContent = ''; histEl.innerHTML = ''; set(hist[n] || ''); }
  }

  // ----- answers -----
  const rootHTML = (t) => esc(t).replace(/√\((\d+)\)/g, '√<span class="rad">$1</span>').replace(/\^(-?\d+)/g, (m, a) => '<span class="sp">' + a.replace('-', '−') + '</span>').replace(/(-?)(\d+)\/(\d+)/g, (m, s, n, d) => (s ? '−' : '') + fr(n, d));
  const fr = (n, d) => `<span class="fr"><span class="n">${n}</span><span class="d">${d}</span></span>`;
  const neg = (t) => t.replace(/^-/, '−').replace(/\^-/, '^−');
  function valHTML(v, ex, src) {
    if (asDms) return C.dms(v);
    if (exactOn) {
      const p = C.exactParts(ex); if (p) return mixed && p.w ? p.w.s + p.w.i + fr(p.w.n, p.w.d || p.d) : p.d ? (p.n[0] === '−' && !/ [+−] /.test(p.n) ? '−' + fr(rootHTML(p.n.slice(1)), p.d) : fr(rootHTML(p.n), p.d)) : rootHTML(p.n);
      if (!ex) { const f = C.frac(v); if (f) return (f.n < 0 ? '−' : '') + fr(Math.abs(f.n), f.d); if (!deg && /a(sin|cos|tan)/.test(src || '')) { const q = C.frac(v / Math.PI, 180); if (q) return (q.n < 0 ? '−' : '') + fr((Math.abs(q.n) === 1 ? '' : Math.abs(q.n)) + 'π', q.d); if (Math.abs(v - Math.PI) < 1e-12) return 'π'; } }
    }
    return rootHTML(neg(C.fmt(v)));
  }
  box = $('.scr');
  const look = () => { box.classList.toggle('mn', scr === 'menu'); box.classList.toggle('res', scr === 'input' && buf === '' && calcLike() && !!out.innerHTML && !!histEl.innerHTML); };
  const putOut = (h, cls) => { out.className = 'out ' + (cls || ''); out.innerHTML = h; out.scrollTop = 0; look(); };
  const AL = [['No unique solution (parallel or identical lines)', 'لا يوجد حل وحيد'], ['No unique solution', 'لا يوجد حل وحيد'], ['No real solutions', 'لا حلول حقيقية'], ['No solution', 'لا يوجد حل'], ['All values of x satisfy this', 'كل قيم x تحقق المعادلة'], ['All values of x', 'كل قيم x'], ['All x except', 'كل x ما عدا'], ['  or  ', '  أو  '], ['(repeated)', '(مكرر)'], ['a must not be 0', 'يجب ألا يكون a صفرًا'], ['is a prime number', 'عدد أولي'], ['Enter the same number of x and y values', 'اكتب العدد نفسه من قيم x وقيم y'], ['Area must be between 0 and 1', 'المساحة بين 0 و1'], ['Check n, p and x', 'راجع n وp وx'], ['No data', 'اكتب البيانات أولًا'], ['Enter a whole number from 2 to 10^12', 'اكتب عددًا صحيحًا من 2 فأكثر']];
  const tr = (t) => (AR ? AL.reduce((s, [a, b]) => s.replace(a, b), String(t)) : String(t));
  const err = (e) => { const m = e.message || 'ERROR'; scr = wiz && scr === 'result' ? 'input' : scr === 'menu' ? 'input' : scr; putOut(esc(tr(m)), 'err'); };
  const list = (a) => putOut(a.map((x) => `<div>${rootHTML(tr(x)).replace(/ -(?=[\d<])/g, ' −').replace(/^-/, '−')}</div>`).join(''), 'list');
  const env = () => ({ ans: last ? last.v : 0, ansX: last ? last.ex : new Map(), deg, mem, memX });
  const num = (t) => C.calc(t === undefined || t === '' ? '0' : t, env()), nice = (v) => C.fmt(+v.toPrecision(10)), either = (v) => { const f = C.frac(v, 10000); return f ? C.fracStr(f) + '  =  ' + nice(v) : nice(v); };

  // ----- modes that ask for values one at a time -----
  const eqLines = (l) => l.map((x, i) => (l.length > 1 && /^x = /.test(x) ? 'x' + '₁₂₃₄'[i] + x.slice(1) : x));
  const data = (t) => { const a = C.parseList(t || ''); if (!a.length) throw new Error('No data'); return a; };
  const W = {
    simul: { n: 'EQN', t: 'a₁x + b₁y = c₁,  a₂x + b₂y = c₂', f: [['a1', 'a₁'], ['b1', 'b₁'], ['c1', 'c₁'], ['a2', 'a₂'], ['b2', 'b₂'], ['c2', 'c₂']], run: (v) => { const g = (k) => num(v[k]), D = g('a1') * g('b2') - g('a2') * g('b1'); if (Math.abs(D) < 1e-12) throw new Error('No unique solution'); return ['x = ' + either((g('c1') * g('b2') - g('c2') * g('b1')) / D), 'y = ' + either((g('a1') * g('c2') - g('a2') * g('c1')) / D)]; } },
    simul3: { n: 'EQN', t: 'ax + by + cz = d', f: [1, 2, 3].flatMap((r) => ['a', 'b', 'c', 'd'].map((k) => [k + r, k + '₁₂₃'[r - 1]])), run: (v) => C.simul3([1, 2, 3].map((r) => ['a', 'b', 'c', 'd'].map((k) => num(v[k + r])))).map((q, i) => 'xyz'[i] + ' = ' + either(q)) },
    quad: { n: 'EQN', t: 'ax² + bx + c = 0', f: [['a', 'a'], ['b', 'b'], ['c', 'c']], run: (v) => { const a = num(v.a), b = num(v.b), c = num(v.c), l = C.quad(String(a), '(' + b + ')', '(' + c + ')', { rootsOnly: true }).lines, y = c - b * b / (4 * a); return l.concat(L('Turning point: ', 'الرأس: ') + '(' + ratio(-b / (2 * a)) + ', ' + ratio(y) + ')'); } },
    cubic: { n: 'EQN', t: 'ax³ + bx² + cx + d = 0', f: [['a', 'a'], ['b', 'b'], ['c', 'c'], ['d', 'd']], run: (v) => { if (num(v.a) === 0) throw new Error('a must not be 0'); return eqLines(C.solve(`(${num(v.a)})*x^3+(${num(v.b)})*x^2+(${num(v.c)})*x+(${num(v.d)})=0`, env()).lines); } },
    stat: { n: 'STAT', t: L('One list', 'قائمة واحدة'), wide: 1, f: [['d', L('Values, with commas', 'القيم، بينها فواصل'), '2,4,4,5,7'], ['q', L('Frequencies (leave empty if none)', 'التكرارات (اتركها فارغة إن لم توجد)'), '1,2,3']], run: (v) => { const r = C.stats(data(v.d), (v.q || '').trim() ? C.parseList(v.q) : null); return [['n', r.n], ['x̄', r.mean], ['Σx', r.sum], ['Σx²', r.sumSq], ['σ', r.popSD], ['σ²', r.popVar], ['s', r.sampSD], ['Sxx', r.Sxx], ['min', r.min], ['Q₁', r.q1], [L('median', 'الوسيط'), r.median], ['Q₃', r.q3], ['max', r.max]].map((q) => q[0] + ' = ' + (isNaN(q[1]) ? '-' : nice(q[1]))); } },
    reg: { n: 'STAT', t: 'y = a + bx', wide: 1, f: [['x', L('x values, with commas', 'قيم x، بينها فواصل'), '1,2,3,4'], ['y', L('y values, with commas', 'قيم y، بينها فواصل'), '3,5,6,9']], run: (v) => { const r = C.regression(data(v.x), data(v.y)); return [['a', r.a], ['b', r.b], ['r', r.r], ['n', r.n], ['x̄', r.mx], ['ȳ', r.my], ['Σx', r.sx], ['Σy', r.sy], ['Σx²', r.sxx], ['Σy²', r.syy], ['Σxy', r.sxy], ['Sxx', r.Sxx], ['Syy', r.Syy], ['Sxy', r.Sxy]].map((q) => q[0] + ' = ' + (isNaN(q[1]) ? '-' : nice(q[1]))); } },
    ncd: { n: 'DIST', t: L('Normal: area between two values', 'الطبيعي: المساحة بين قيمتين'), f: [['l', L('Lower value (empty for −∞)', 'القيمة الصغرى (فارغة تعني −∞)')], ['u', L('Upper value (empty for ∞)', 'القيمة الكبرى (فارغة تعني ∞)')], ['m', 'μ', '0'], ['s', 'σ', '1']], run: (v) => { const m = num(v.m), s = v.s ? num(v.s) : 1; if (s <= 0) throw new Error('σ > 0'); const a = v.l ? C.phi((num(v.l) - m) / s) : 0, b = v.u ? C.phi((num(v.u) - m) / s) : 1; return ['P = ' + +(b - a).toPrecision(8), 'P ≈ ' + (b - a).toFixed(4)]; } },
    inv: { n: 'DIST', t: L('Normal: find x from the area on its left', 'الطبيعي: جد x من المساحة على يسارها'), f: [['p', L('Area on the left', 'المساحة على اليسار')], ['m', 'μ', '0'], ['s', 'σ', '1']], run: (v) => { const z = C.invPhi(num(v.p)), m = num(v.m), s = v.s ? num(v.s) : 1; return ['x = ' + nice(+(m + z * s).toPrecision(8)), 'z = ' + z.toFixed(4)]; } },
    bin: { n: 'DIST', t: L('Binomial', 'ذو الحدين'), f: [['n', 'n'], ['p', 'p'], ['x', 'x']], run: (v) => { const r = C.binom(num(v.n), num(v.p), num(v.x)); return ['P(X = x) = ' + +r.eq.toPrecision(7), 'P(X ≤ x) = ' + +r.le.toPrecision(7), 'P(X > x) = ' + +Math.max(0, 1 - r.le).toPrecision(7)]; } },
    table: { n: 'TABLE', t: 'f(x)', f: [['f', 'f(x) =', 'x^2'], ['a', L('Start', 'البداية'), '1'], ['b', L('End', 'النهاية'), '5'], ['s', L('Step', 'الزيادة'), '1']], run: (v) => {
      const a = v.a ? num(v.a) : 1, b = v.b ? num(v.b) : 5, s = v.s ? num(v.s) : 1, n = Math.floor((b - a) / s + 1e-9) + 1; if (!v.f) throw new Error('f(x) = ?'); if (!(s > 0) || n < 1 || n > 60) throw new Error(L('Too many rows, or a wrong step', 'عدد الصفوف كبير أو الزيادة خطأ')); const o = env(); let h = '';
      for (let i = 0; i < n; i++) { const x = +(a + i * s).toPrecision(12); let y; try { y = nice(C.calc(v.f, Object.assign({}, o, { mem: Object.assign({}, mem, { x }) }))); } catch (e) { if (!/Math/.test(e.message)) throw e; y = 'ERROR'; } h += `<tr><td>${neg(nice(x))}</td><td>${neg(y)}</td></tr>`; }
      return { html: `<table><tr><th><i>x</i></th><th>f(<i>x</i>)</th></tr>${h}</table>` }; } },
  };
  W.factor = { n: 'FACTOR', t: 'Factorise', wide: 1, f: [['e', 'Expression in x', 'x^2-5x+6']], run: (v) => { if (!v.e) throw new Error('No data'); const f = C.factorise(v.e); return [f.text]; } };
  const ratio = (v) => { const f = C.frac(v, 1000); return f ? C.fracStr(f) : nice(v); };
  ['>', '<', '≥', '≤'].forEach((s, i) => { W['ineq' + i] = { n: 'INEQ', t: 'ax² + bx + c ' + s + ' 0', f: W.quad.f, run: (v) => C.inequality(num(v.a), num(v.b), num(v.c), s).lines }; });
  function ask() {
    scr = 'input'; ed.style.display = ''; histEl.innerHTML = ''; const f = wiz.f[wiz.i]; lb.textContent = wiz.t + '   ·   ' + f[1] + '   ' + (wiz.i + 1) + '/' + wiz.f.length; ph = f[2] || '0'; set(wiz.v[f[0]] || ''); fresh = !!buf; putOut('');
  }
  function start(m) {
    menu = null; scr = 'input'; fresh = false; const w = W[m]; histEl.innerHTML = ''; ed.style.display = ''; putOut('');
    if (w) { cur = 'wiz'; wiz = Object.assign({ v: {}, i: 0 }, w); chips(); ask(); } else {
      wiz = null; cur = m; lb.textContent = m === 'solve' ? L('Any equation in x. SHIFT (−) gives =', 'أي معادلة في x. الإشارة = من SHIFT ثم (−)') : m === 'cmplx' ? L('Complex numbers. SHIFT Ans gives i', 'أعداد مركبة. الحرف i من SHIFT ثم Ans') : ''; ph = m === 'solve' ? 'x^2-5x+6=0' : m === 'cmplx' ? '(3+4i)(1-2i)' : ''; chips(); set('');
    }
    focus();
  }

  // ----- menus -----
  function openMenu(title, items) { menu = items; scr = 'menu'; ed.style.display = 'none'; histEl.innerHTML = ''; lb.textContent = title; putOut(items.map((x, i) => `<button type="button" class="mi" data-i="${i}"><b>${i + 1}</b> ${esc(x[0])}</button>`)  .join(''), 'list' + (items.length < 4 || items.some((x) => x[0].length > 21) ? ' one' : '')); }
  const pick = (i) => { const m = menu && menu[i]; if (m) m[1](); };
  out.addEventListener('click', (e) => { const b = e.target.closest('.mi'); if (b && scr === 'menu') pick(+b.dataset.i); });
  const back = () => { menu = null; scr = 'input'; ed.style.display = ''; putOut(''); if (wiz) { const k = buf; ask(); if (k) { fresh = false; set(k); } } else { lb.textContent = ''; show(); } };
  const sub = (t, a) => () => openMenu(t, a.map(([l, m]) => [l, () => start(m)]));
  const modes = () => openMenu(L('Choose a mode', 'اختر الوضع'), [
    [L('Calculate', 'حساب'), () => start('comp')],
    [L('Equations', 'معادلات'), sub(L('Equations', 'معادلات'), [[L('Two unknowns (x, y)', 'مجهولان (x, y)'), 'simul'], [L('Three unknowns (x, y, z)', 'ثلاثة مجاهيل (x, y, z)'), 'simul3'], [L('Quadratic', 'تربيعية'), 'quad'], [L('Cubic', 'تكعيبية'), 'cubic'], [L('Any equation in x', 'أي معادلة في x'), 'solve']])],
    [L('Inequality', 'متباينة'), sub(L('Quadratic inequality', 'متباينة تربيعية'), ['>', '<', '≥', '≤'].map((s, i) => ['ax² + bx + c ' + s + ' 0', 'ineq' + i]))],
    [L('Statistics', 'إحصاء'), sub(L('Statistics', 'إحصاء'), [[L('One list: mean, σ, quartiles', 'قائمة واحدة: الوسط، σ، الربيعيات'), 'stat'], [L('Two lists: regression, r', 'قائمتان: الانحدار، r'), 'reg']])],
    [L('Distributions', 'توزيعات'), sub(L('Distributions', 'توزيعات'), [[L('Normal: area', 'الطبيعي: المساحة'), 'ncd'], [L('Normal: find x', 'الطبيعي: جد x'), 'inv'], [L('Binomial', 'ذو الحدين'), 'bin']])],
    [L('Table of f(x)', 'جدول f(x)'), () => start('table')], ['Factorise', () => start('factor')], [L('Complex', 'أعداد مركبة'), () => start('cmplx')]]);
  const setup = () => openMenu(L('Settings', 'الإعدادات'), [[L('Angles in degrees', 'الزوايا بالدرجات'), () => { deg = true; done(); }], [L('Angles in radians', 'الزوايا بالراديان'), () => { deg = false; done(); }], [L('Answers as fractions and roots', 'الأجوبة كسور وجذور'), () => { exactOn = true; done(); }], [L('Answers as decimals', 'الأجوبة عشرية'), () => { exactOn = false; done(); }]]);
  const done = () => { back(); chips(); };
  const fnMenu = () => openMenu(L('More functions', 'اقترانات أخرى'), (cur === 'cmplx' ? [['Arg', 'arg('], ['Conj', 'conj('], ['Re', 're('], ['Im', 'im(']] : [['sinh', 'sinh('], ['cosh', 'cosh('], ['tanh', 'tanh('], [L('GCD (HCF)', 'GCD العامل المشترك الأكبر'), 'gcd('], [L('LCM', 'LCM المضاعف المشترك الأصغر'), 'lcm('], ['Σ', 'T:sum'], [L('Random number', 'عدد عشوائي'), 'Ran']]).map(([l, v]) => [l, () => { back(); if (v[1] === ':') tmpl(v.slice(2)); else insert(v); }]));
  const LET = ['A', 'B', 'C', 'D', 'F', 'x', 'y', 'M'];
  function sto() { if (buf && calcLike()) exe(); if (!last || out.classList.contains('err')) return; openMenu(L('Store the answer in', 'خزّن الجواب في'), LET.map((k) => [k + '  =  ' + C.fmt(mem[k.toLowerCase()]), () => { keep(k, last.v, last.ex); back(); set(''); histEl.innerHTML = 'Ans → ' + k; putOut(valHTML(last.v, last.ex, last.s)); }])); }
  const keep = (k, v, ex) => { mem[k.toLowerCase()] = v; memX[k.toLowerCase()] = ex || null; chips(); };
  const rcl = () => openMenu(L('Use a stored number', 'استعمل عددًا مخزّنًا'), LET.map((k) => [k + '  =  ' + C.fmt(mem[k.toLowerCase()]), () => { back(); insert(k); }]));
  function plusM(s) { if (buf && calcLike()) exe(); if (!last || out.classList.contains('err')) return; let ex = null; const m = C.exact(s > 0 ? 'm+ans' : 'm-ans', { deg, ansX: last.ex, memX }); if (last.ex && m) ex = m; keep('M', mem.m + s * last.v, ex); histEl.innerHTML = 'M = ' + rootHTML(neg(C.fmt(mem.m))); }

  // ----- keys -----
  const K = (l, v, c, sl, sv) => ({ l, v, c: c || '', sl, sv });
  const ROWS = [
    ['top', [K('SHIFT', '@sh', 'ctl'), K(L('MODE', 'وضع'), '@mode', 'ctl'), 'DP', K(L('SET', 'إعداد'), '@set', 'ctl'), K(L('EXIT', 'خروج'), '@exit', 'ctl')]],
    ['r6', [K('f(…)', '@fn', 'fn'), K('STO', '@sto', 'fn', 'RCL', '@rcl'), K('<i style="all:unset;font-style:italic">x</i>', 'x', 'fn', 'y', 'y'), K('π', 'π', 'fn', 'e', 'e'), K('° ′ ″', '@dms', 'fn', L('FACT', 'أولي'), '@fact'), K('S⇔D', '@sd', 'fn', 'a b/c', '@mix')]],
    ['r6', [K('a/b', '@frac', 'fn', '÷', '÷'), K('√', '@sqrt', 'fn', '∛', 'cbrt('), K('x²', '^2', 'fn', 'x³', '^3'), K('xⁿ', '@pow', 'fn', 'ⁿ√', 'T:root'), K('log', 'log(', 'fn', '10ⁿ', '@ten'), K('ln', 'ln(', 'fn', 'eⁿ', '@ee')]],
    ['r6', [K('x⁻¹', '^(-1)', 'fn', 'x!', '!'), K('logₐ', 'T:logb', 'fn', 'Σ', 'T:sum'), K('∫', 'T:integ', 'fn', 'd/dx', 'T:diff'), K('sin', 'sin(', 'fn', 'sin⁻¹', 'asin('), K('cos', 'cos(', 'fn', 'cos⁻¹', 'acos('), K('tan', 'tan(', 'fn', 'tan⁻¹', 'atan(')]],
    ['r6', [K('(−)', '-', 'fn', '=', '='), K('(', '(', 'fn', ',', ','), K(')', ')', 'fn', '|x|', 'abs('), K('nCr', 'ᴄ', 'fn', 'nPr', 'ᴘ'), K('%', '%', 'fn', 'Ran#', 'Ran'), K('M+', '@mp', 'fn', 'M−', '@mm')]],
    ['r5', [K('7', '7', 'num'), K('8', '8', 'num'), K('9', '9', 'num'), K('DEL', '@del', 'del'), K('AC', '@ac', 'del')]],
    ['r5', [K('4', '4', 'num'), K('5', '5', 'num'), K('6', '6', 'num'), K('×', '×', 'op'), K('÷', '÷', 'op')]],
    ['r5', [K('1', '1', 'num'), K('2', '2', 'num'), K('3', '3', 'num'), K('+', '+', 'op'), K('−', '−', 'op')]],
    ['r5', [K('0', '0', 'num'), K('.', '.', 'num'), K('<span style="font-size:15px">×10ⁿ</span>', '@e10', 'op'), K('<span style="font-size:15px">Ans</span>', 'Ans', 'op', 'i', 'i'), K('=', '@exe', 'eq')]],
  ];
  function drawKeys() {
    keys.classList.toggle('shifted', shift);
    keys.innerHTML = ROWS.map(([c, r]) => `<div class="row ${c}">` + r.map((k) => (k === 'DP' ? `<div class="dp">${[['◀', '@left', 'Left'], ['▲', '@up', 'Up'], ['▼', '@down', 'Down'], ['▶', '@right', 'Right']].map(([l, v, n]) => `<button type="button" class="k" data-v="${v}" aria-label="${n}">${l}</button>`).join('')}</div>`
      : `<button type="button" class="k ${k.c}${k.v === '@sh' && shift ? ' on' : ''}" data-v="${esc(shift && k.sl ? k.sv : k.v)}">${k.sl ? `<i>${k.sl}</i>` : ''}<span>${k.l}</span></button>`)).join('') + '</div>').join('');
  }
  function chips() {
    $('[data-c=deg]').textContent = deg ? L('Degrees', 'درجات') : L('Radians', 'راديان'); $('[data-c=ex]').textContent = exactOn ? L('Exact', 'كسور وجذور') : L('Decimal', 'عشري');
    $('.chips .sh').hidden = !shift; $('.mm').hidden = !mem.m; $('.md').textContent = wiz ? wiz.n : cur === 'cmplx' ? 'CMPLX' : cur === 'solve' ? 'SOLVE' : '';
  }
  $('.chips').addEventListener('click', (e) => { const c = e.target.dataset.c; if (!c) return; if (c === 'deg') deg = !deg; else { exactOn = !exactOn; asDms = false; again(); } chips(); });
  const again = () => { if (cur === 'comp' && last && scr === 'input' && buf === '' && !out.classList.contains('err')) putOut(valHTML(last.v, last.ex, last.s)); };
  function press(v) {
    if (v === '@sh') { shift = !shift; drawKeys(); chips(); return; }
    if (shift) { shift = false; drawKeys(); chips(); }
    if (scr === 'menu' && /^[1-9]$/.test(v)) { pick(+v - 1); return; }
    if (scr === 'menu' && !/^@/.test(v)) return;
    if (v[1] === ':') { tmpl(v.slice(2)); return; }
    switch (v) {
      case '@del': del(); return;
      case '@ac': asDms = false; if (scr === 'menu') back(); if (wiz && scr === 'result') { wiz.i = 0; ask(); return; } set(''); putOut(''); histEl.innerHTML = ''; hIdx = hist.length; return;
      case '@exe': exe(); return;
      case '@sd': if (asDms) asDms = false; else { exactOn = !exactOn; } chips(); again(); return;
      case '@mix': mixed = !mixed; exactOn = true; asDms = false; chips(); again(); return;
      case '@dms': { if (buf === '' && last && cur === 'comp' && scr === 'input') { asDms = !asDms; again(); return; } const t = buf.slice(0, pos); insert(/°\d+(\.\d+)?$/.test(t) ? '′' : /′\d+(\.\d+)?$/.test(t) ? '″' : '°'); return; }
      case '@fact': fact(); return;
      case '@frac': tmpl('frac'); return; case '@pow': tmpl('pow'); return; case '@sqrt': tmpl('sqrt'); return;
      case '@ten': if (ready()) cut(pos, pos, '10^()', pos + 4); return;
      case '@ee': if (ready()) cut(pos, pos, 'e^()', pos + 3); return;
      case '@e10': if (ready()) cut(pos, pos, (buf === '' ? '1' : '') + '×10^()', pos + (buf === '' ? 1 : 0) + 5); return;
      case '@left': move(-1); return; case '@right': move(1); return; case '@up': vert(-1); return; case '@down': vert(1); return;
      case '@mode': modes(); return; case '@set': setup(); return; case '@fn': fnMenu(); return;
      case '@sto': sto(); return; case '@rcl': rcl(); return; case '@mp': plusM(1); return; case '@mm': plusM(-1); return;
      case '@exit': if (scr === 'menu') back(); else start('comp'); return;
      default: insert(v);
    }
  }
  function fact() { try { const n = buf ? num(buf) : last ? last.v : 0, r = C.primeFactors(n); if (buf) histEl.innerHTML = draw(buf, -1); putOut(esc(tr(r.text))); out.style.fontSize = ''; } catch (e) { err(e); } }
  function exe() {
    try {
      if (scr === 'menu') { pick(0); return; }
      if (wiz) {
        if (scr === 'result') { wiz.i = 0; ask(); return; }
        const k = wiz.f[wiz.i][0]; if (buf && !wiz.wide && k !== 'f') num(buf); wiz.v[k] = buf;
        if (wiz.i < wiz.f.length - 1) { wiz.i++; ask(); return; }
        const r = wiz.run(wiz.v); scr = 'result'; ed.style.display = 'none'; lb.textContent = wiz.t; if (r.html) putOut(r.html, 'list'); else list(r); return;
      }
      if (!buf) return;
      if (cur === 'solve') { list(C.solve(buf, env()).lines); return; }
      const s = buf;
      if (cur === 'cmplx') { const z = C.ccalc(s, { deg, ansC }); ansC = z; last = last || { v: 0, ex: new Map() }; histEl.innerHTML = draw(s, -1); hist.push(s); hIdx = hist.length; list([C.cFmt(z, (v) => (exactOn && C.frac(v) ? C.fracStr(C.frac(v)) : C.fmt(v))), C.cPolar(z, deg)]); set(''); return; }
      const v = C.calc(s, env()), ex = /Ran/.test(s) ? null : C.exact(s, env()); last = { v, ex, s }; asDms = false; if (hist[hist.length - 1] !== s) hist.push(s); hIdx = hist.length;
      if (/[°′″]/.test(s) && !/(sin|cos|tan)/.test(s)) asDms = true;
      histEl.innerHTML = draw(s, -1); putOut(valHTML(v, ex, s)); set('');
    } catch (e) { err(e); }
  }
  keys.addEventListener('mousedown', (e) => e.preventDefault());
  keys.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { press(b.dataset.v); if (!touch) focus(); } });
  const focus = () => { if (!touch && root.classList.contains('open')) ed.focus({ preventScroll: true }); };
  root.addEventListener('keydown', (e) => {
    e.stopPropagation(); if (e.key === 'Escape') { toggle(false); return; }
    if (e.target.closest('button') && /^(Enter| |Tab)$/.test(e.key)) return; if (e.ctrlKey || e.metaKey || e.altKey) return;
    const m = { Enter: '@exe', '=': cur === 'solve' ? '=' : '@exe', ArrowUp: '@up', ArrowDown: '@down', ArrowLeft: '@left', ArrowRight: '@right', Backspace: '@del', '/': '÷', '*': '×', '^': '@pow' }, k = e.key;
    if (m[k]) { e.preventDefault(); press(m[k]); } else if (k === 'Home') { pos = 0; show(); e.preventDefault(); } else if (k === 'End') { pos = buf.length; show(); e.preventDefault(); } else if (k.length === 1 && /[\dA-Za-z.+\-(),!%°]/.test(k)) { e.preventDefault(); press(k === '-' ? (buf || last ? '−' : '-') : k); }
  });
  ed.addEventListener('paste', (e) => { e.preventDefault(); const t = (e.clipboardData && e.clipboardData.getData('text')) || ''; if (t) insert(t.replace(/\s+/g, '').slice(0, 300)); });
  $('.scr').addEventListener('click', focus); ['keyup', 'keypress'].forEach((n) => root.addEventListener(n, (e) => e.stopPropagation()));
  function toggle(v) { const o = v === undefined ? !root.classList.contains('open') : v; if (host) { show(); setTimeout(focus, 30); return; } root.classList.toggle('open', o); fab.style.display = o ? 'none' : ''; if (o) { show(); setTimeout(focus, 30); } }
  fab.addEventListener('click', () => toggle(true)); $('.xbtn').addEventListener('click', () => toggle(false));
  document.addEventListener('pointerdown', (e) => { if (!host && root.classList.contains('open') && !root.contains(e.target) && e.target !== fab) toggle(false); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) toggle(false); });
  (function () { // drag by the top line
    const h = $('.hd'); let sx, sy, ox, oy, on = false;
    h.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; on = true; const r = root.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', (e) => { if (!on) return; Object.assign(root.style, { right: 'auto', bottom: 'auto', left: Math.max(0, Math.min(innerWidth - root.offsetWidth, ox + e.clientX - sx)) + 'px', top: Math.max(0, Math.min(innerHeight - 60, oy + e.clientY - sy)) + 'px' }); });
    ['pointerup', 'pointercancel'].forEach((n) => h.addEventListener(n, () => { on = false; }));
  })();
  drawKeys(); start('comp');
  window.APCalcUI = { open: () => toggle(true), close: () => toggle(false), toggle: () => toggle(), press };
})();
