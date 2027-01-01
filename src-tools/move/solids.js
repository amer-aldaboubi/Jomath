/* مجسمات يلفّها الطالب. مثل labs.js، لكن solid يعطي الأشكال في فضاء محوره y إلى أعلى:
   { face, color, op }  { edge, color, w }  { square } زاوية قائمة  { skin: (u, v) => نقطة }  { at, s, color } كتابة */
import { num, one, fr, rng, plus } from './labs.js';
const RED = '#B3261E', GREEN = '#1C6B46', BLUE = '#1D56B0', INK = '#16235A', PURPLE = '#6A2C91', GREY = '#7C89A6';
const sq = (n) => { const r = Math.sqrt(n); return Number.isInteger(r) ? String(r) : `\\sqrt{${n}}\\approx ${num(r)}`; };
const root = (n) => (Number.isInteger(Math.sqrt(n)) ? String(Math.sqrt(n)) : `\\sqrt{${n}}`);
const deg = (t) => (Math.atan(t) * 180) / Math.PI, rad = (t) => (t * Math.PI) / 180;
const pi = (v) => (Math.abs(v - 1) < 1e-9 ? '\\pi' : fr(v) + '\\pi');
const edges = (P, pairs, color = GREY, w = 1) => pairs.map(([a, b]) => ({ edge: [P[a], P[b]], color, w }));
const mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
const box = (w, d, h, [x, y, z] = [0, 0, 0]) => [[0, 0, 0], [w, 0, 0], [w, 0, d], [0, 0, d], [0, h, 0], [w, h, 0], [w, h, d], [0, h, d]].map(([a, b, c]) => [a + x, b + y, c + z]);
const BOXE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const BOXF = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
const faces = (P, list, color = BLUE, op = 0.07) => list.map((f) => ({ face: f.map((i) => P[i]), color, op }));
const disk = (r, y) => (u, v) => [r * v * Math.cos(2 * Math.PI * u), y, r * v * Math.sin(2 * Math.PI * u)];
const ring = (f, color = GREY, w = 0.8, n = 48) => Array.from({ length: n }, (_, i) => ({ edge: [f(i / n), f((i + 1) / n)], color, w }));

const inBox = (p) => {
  const P = box(p.l, p.w, p.h), A = P[3], C = P[1], G = P[5];
  return [...faces(P, BOXF), ...edges(P, BOXE), { face: [A, C, G], color: RED, op: 0.28 }, { edge: [A, C], color: RED, w: 2 }, { edge: [C, G], color: GREEN, w: 2 }, { edge: [A, G], color: PURPLE, w: 2 }, { square: [C, A, G], color: INK },
    { at: mid(P[3], P[2]), s: `$l=${p.l}$`, color: INK }, { at: mid(P[1], P[2]), s: `$w=${p.w}$`, color: INK }, { at: mid(C, G), s: `$h=${p.h}$`, color: GREEN }];
};
const BOXV = [['l', rng(1, 8), 4, 'الطول'], ['w', rng(1, 8), 3, 'العرض'], ['h', rng(1, 12), 5, 'الارتفاع']];
const fl = (p) => p.l * p.l + p.w * p.w;
const diagonal = {
  tab: 'قطر الصندوق', head: 'قطر متوازي المستطيلات', v: BOXV, dots: [], solid: inBox,
  eq: (p) => `$d=${sq(fl(p) + p.h * p.h)}$`,
  say: (p) => [`الخط الأحمر على القاعدة. من نظرية فيثاغورس طوله $\\sqrt{${p.l}^2+${p.w}^2}=${sq(fl(p))}$`, `الخط الأخضر رأسي وطوله $${p.h}$، وهو عمودي على الأحمر.`, `إذن طول القطر البنفسجي $d=\\sqrt{${fl(p)}+${p.h * p.h}}=${sq(fl(p) + p.h * p.h)}$`, `أو مباشرة من القانون: $d=\\sqrt{${p.l}^2+${p.w}^2+${p.h}^2}$`],
  goals: [{ q: 'اجعل طول القطر $3$.', ok: (p) => fl(p) + p.h * p.h === 9, hint: 'تحتاج ثلاثة مربعات كاملة مجموعها $9$.' }, { q: 'اجعل طول القطر $7$.', ok: (p) => fl(p) + p.h * p.h === 49, hint: 'تحتاج ثلاثة مربعات كاملة مجموعها $49$. ابدأ بـ $2$ و $3$.' }, { q: '$l=4$ و $w=3$. اجعل طول القطر $13$.', ok: (p) => p.l === 4 && p.w === 3 && p.h === 12, hint: 'الخط الأحمر طوله $5$. إذن $5^2+h^2=13^2$.' }],
};
const th = (p) => p.h / Math.sqrt(fl(p));
const baseangle = {
  tab: 'الزاوية مع القاعدة', head: 'الزاوية بين القطر والقاعدة', v: BOXV, dots: [],
  solid: (p) => [...inBox(p), { at: [0.24 * p.l, 0.06 * p.h, p.w - 0.24 * p.w], s: `$${one(deg(th(p)))}^\\circ$`, color: PURPLE }],
  eq: (p) => `$\\theta${p.h * p.h === fl(p) ? '=' : '\\approx '}${one(deg(th(p)))}^\\circ$`,
  say: (p) => [`الخط الأحمر هو مسقط القطر على القاعدة، وطوله $${sq(fl(p))}$`, 'الزاوية المطلوبة بين القطر البنفسجي والخط الأحمر، في المثلث الأحمر القائم.', `$\\tan\\theta=\\frac{${p.h}}{${root(fl(p))}}$، إذن $\\theta${p.h * p.h === fl(p) ? '=' : '\\approx '}${one(deg(th(p)))}^\\circ$`],
  goals: [{ q: '$l=4$ و $w=3$. اجعل الزاوية $45^\\circ$.', ok: (p) => p.l === 4 && p.w === 3 && p.h === 5, from: { h: 2 }, hint: 'عند $45^\\circ$ يتساوى الارتفاع وطول الخط الأحمر.' }, { q: 'اجعل الزاوية أكبر من $75^\\circ$.', ok: (p) => th(p) > Math.tan(rad(75)), hint: 'اجعل الصندوق مرتفعًا وقاعدته صغيرة.' }],
};
const FACE = 'الوجه', EDGE = 'الحافة';
const pyramid = {
  tab: 'الهرم', head: 'الزوايا في هرم قاعدته مربعة', dots: [], v: [['b', [2, 4, 6, 8], 6, 'ضلع القاعدة'], ['h', rng(1, 8), 4, 'الارتفاع'], ['to', [FACE, EDGE], FACE, 'الزاوية بين القاعدة وماذا؟', undefined, '']],
  solid: (p) => {
    const a = p.b / 2, P = [[-a, 0, -a], [a, 0, -a], [a, 0, a], [-a, 0, a], [0, p.h, 0]], O = [0, 0, 0], M = p.to === FACE ? [0, 0, a] : P[2];
    return [...faces(P, [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), ...edges(P, [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]]), { face: [O, M, P[4]], color: RED, op: 0.3 }, { edge: [O, M], color: RED, w: 2 }, { edge: [O, P[4]], color: GREEN, w: 2 }, { edge: [M, P[4]], color: PURPLE, w: 2 }, { square: [O, M, P[4]], color: INK },
      { at: [0, p.h / 2, 0], s: `$h=${p.h}$`, color: GREEN }, { at: M, s: p.to === FACE ? '$M$' : '$C$', color: INK }, { at: [0, 0, -a], s: `$b=${p.b}$`, color: INK }];
  },
  eq: (p) => `$\\theta${p.to === FACE && p.h === p.b / 2 ? '=' : '\\approx '}${one(deg(p.h / (p.to === FACE ? p.b / 2 : p.b / Math.SQRT2)))}^\\circ$`,
  say: (p) => (p.to === FACE ? [`مع الوجه المائل: نستعمل $M$، منتصف ضلع القاعدة. من المركز إلى $M$: $${p.b}\\div 2=${p.b / 2}$`, `$\\tan\\theta=\\frac{${p.h}}{${p.b / 2}}$`] : [`مع الحافة المائلة: نستعمل الرأس $C$. من المركز إلى $C$: $\\sqrt{${p.b / 2}^2+${p.b / 2}^2}=${sq((p.b * p.b) / 2)}$`, `$\\tan\\theta=\\frac{${p.h}}{\\sqrt{${(p.b * p.b) / 2}}}$`]),
  goals: [{ q: '$b=6$. أظهر مثلث الزاوية بين الحافة المائلة والقاعدة.', ok: (p) => p.to === EDGE && p.b === 6, hint: 'الحافة تبدأ من رأس من رؤوس القاعدة.' }, { q: 'اجعل الزاوية بين الوجه المائل والقاعدة $45^\\circ$.', ok: (p) => p.to === FACE && p.h === p.b / 2, hint: 'عند $45^\\circ$ يساوي الارتفاع المسافة من المركز إلى $M$.' }],
};

const towers = (w) => (w === 1 ? 'مكعب واحد' : w === 2 ? 'مكعبان' : `${w} مكعبات`);
const cubes = {
  head: 'المساقط الثلاثة لمجسم من مكعبات', dots: [], v: [['a', rng(1, 4), 1, 'البرج الأحمر (أمام)'], ['b', rng(1, 4), 2, 'البرج الأخضر (خلف يسار)'], ['c', rng(1, 4), 1, 'البرج البنفسجي (خلف يمين)']].map((x) => [...x, undefined, '']), flat: 1, tip: 'لُفّ المجسم بسحبه إلى اليمين أو اليسار. اضغط الأمامي والجانبي والعلوي لترى كل مسقط.',
  solid: (p) => [[p.a, [0, 0, 1], RED], [p.b, [0, 0, 0], GREEN], [p.c, [1, 0, 0], PURPLE]].flatMap(([n, [x, , z], color]) => rng(0, n - 1).flatMap((k) => { const P = box(1, 1, 1, [x, k, z]); return [...faces(P, BOXF, color, 0.5), ...edges(P, BOXE, INK, 1)]; })),
  eq: (p) => `عدد المكعبات $${p.a}+${p.b}+${p.c}=${p.a + p.b + p.c}$`,
  say: (p) => [`المسقط الأمامي: العمود الأيسر ${towers(Math.max(p.a, p.b))} (الأعلى بين الأحمر والأخضر)، والأيمن ${towers(p.c)}.`, `المسقط الجانبي من اليمين: جهة الأمام ${towers(p.a)}، وجهة الخلف ${towers(Math.max(p.b, p.c))} (الأعلى بين الأخضر والبنفسجي).`, 'المسقط العلوي: ثلاثة مربعات دائمًا. هو يبيّن شكل القاعدة، ولا يبيّن الارتفاع.'],
  goals: [{ q: 'ابنِ مجسمًا مسقطه الأمامي: العمود الأيسر $3$ والأيمن $1$.', ok: (p) => Math.max(p.a, p.b) === 3 && p.c === 1, hint: 'العمود الأيسر في المسقط الأمامي هو الأعلى بين البرجين الأحمر والأخضر.' }, { q: 'المسقط الأمامي: الأيسر $4$ والأيمن $2$. والمسقط الجانبي: جهة الأمام $1$ وجهة الخلف $4$. ابنِ المجسم.', ok: (p) => p.a === 1 && p.b === 4 && p.c === 2, hint: 'جهة الأمام في المسقط الجانبي هي البرج الأحمر وحده.' }, { q: 'استعمل $12$ مكعبًا.', ok: (p) => p.a + p.b + p.c === 12, hint: 'كل برج يصل إلى $4$ مكعبات.' }],
};

const CYL = 'أسطوانة', CON = 'مخروط', CUB = 'مكعب', HOR = 'موازٍ للقاعدة', VER = 'عمودي على القاعدة', SLA = 'مائل';
const cutName = { [CYL]: { [HOR]: 'دائرة', [VER]: 'مستطيل', [SLA]: 'شكل بيضوي (قطع ناقص)' }, [CON]: { [HOR]: 'دائرة', [VER]: 'مثلث متطابق الضلعين', [SLA]: 'شكل بيضوي (قطع ناقص)' }, [CUB]: { [HOR]: 'مربع', [VER]: 'مربع', [SLA]: 'مستطيل' } };
const slice = {
  tab: 'المقاطع', head: 'اقطع المجسم بمستوى', dots: [], v: [['s', [CYL, CON, CUB], CYL, 'المجسم', undefined, ''], ['c', [HOR, VER, SLA], HOR, 'المستوى القاطع', undefined, '']],
  solid: ({ s, c }) => {
    const R = 2, H = 4, n = 60, A = Array.from({ length: n }, (_, i) => (2 * Math.PI * i) / n), body = [];
    if (s === CUB) { const P = box(4, 4, 4, [-2, 0, -2]); body.push(...faces(P, BOXF, BLUE, 0.12), ...edges(P, BOXE)); }
    else { const top = s === CYL ? R : 0; body.push({ skin: (u, v) => disk(R + (top - R) * v, H * v)(u, 1), color: BLUE, op: 0.2, nu: 48 }, { skin: disk(R, 0), color: BLUE, op: 0.14, nu: 48 }, ...ring((u) => disk(R, 0)(u, 1))); if (top) body.push({ skin: disk(R, H), color: BLUE, op: 0.14, nu: 48 }, ...ring((u) => disk(R, H)(u, 1))); }
    const y0 = s === CON ? 1.4 : 2, k = s === CUB ? 1 : 0.5;
    const f = s === CUB ? (c === HOR ? [[-2, y0, -2], [2, y0, -2], [2, y0, 2], [-2, y0, 2]] : c === VER ? [[-2, 0, 0], [2, 0, 0], [2, 4, 0], [-2, 4, 0]] : [[-2, 0, -2], [2, 4, -2], [2, 4, 2], [-2, 0, 2]])
      : c === VER ? (s === CYL ? [[-R, 0, 0], [R, 0, 0], [R, H, 0], [-R, H, 0]] : [[-R, 0, 0], [R, 0, 0], [0, H, 0]])
        : A.map((a) => { const m = c === SLA ? k : 0, r = s === CYL ? R : (R * (1 - y0 / H)) / (1 + (R * m * Math.cos(a)) / H); return [r * Math.cos(a), y0 + m * r * Math.cos(a), r * Math.sin(a)]; });
    const q = 2.7, pl = c === VER ? [[-q, -0.5, 0], [q, -0.5, 0], [q, 4.6, 0], [-q, 4.6, 0]] : (() => { const m = c === SLA ? k : 0; return [[-q, y0 - m * q, -q], [q, y0 + m * q, -q], [q, y0 + m * q, q], [-q, y0 - m * q, q]]; })();
    return [...body, { face: pl, color: GREY, op: 0.13 }, { face: f, color: RED, op: 0.55 }, ...f.map((a, i) => ({ edge: [a, f[(i + 1) % f.length]], color: RED, w: 1.6 }))];
  },
  eq: ({ s, c }) => `المقطع: ${cutName[s][c]}`,
  say: ({ s, c }) => [c === HOR ? 'المستوى يوازي القاعدة، فالمقطع عرضي وشكله مثل القاعدة.' : c === VER ? (s === CUB ? 'المستوى يوازي وجهين من المكعب، فالمقطع يطابقهما.' : s === CYL ? 'المستوى يمر بمحور الأسطوانة: عرض المقطع قطر القاعدة، وطوله الارتفاع.' : 'المستوى يمر برأس المخروط: قاعدة المقطع قطر القاعدة، وضلعاه متطابقان.') : s === CUB ? 'المستوى يمر بحافتين متقابلتين: أحد البعدين حافة المكعب، والآخر قطر وجهه، وهو أطول.' : 'المستوى مائل ولا يمس القاعدة، فالدائرة تستطيل وتصبح بيضوية.', s !== CUB && c === HOR && (s === CYL ? 'في الأسطوانة كل المقاطع العرضية متطابقة.' : 'في المخروط تصغر الدائرة كلما ارتفع المستوى.')],
  goals: [{ q: 'اجعل المقطع مثلثًا.', ok: (p) => p.s === CON && p.c === VER }, { q: 'اجعل المقطع مستطيلًا.', ok: (p) => cutName[p.s][p.c] === 'مستطيل', hint: 'جرّب الأسطوانة بمستوى يمر بمحورها.' }, { q: 'اقطع المخروط ليكون المقطع دائرة.', ok: (p) => p.s === CON && p.c === HOR, hint: 'شكل القاعدة دائرة.' }],
};

const TURN = ['turn', rng(0, 360, 30), 90, 'اسحب لتدور المنطقة', '^\\circ', 'الدوران'];
const spin = (f, axis, n) => (u, v) => { const a = rad(n * u), [s, r] = f(v); return axis === 'x' ? [s, r * Math.cos(a), r * Math.sin(a)] : [r * Math.cos(a), s, r * Math.sin(a)]; };
const REC = 'مستطيل', TRI = 'مثلث قائم', HAL = 'نصف دائرة', MADE = { [REC]: 'أسطوانة', [TRI]: 'مخروط', [HAL]: 'كرة' };
const PROF = { [REC]: [[0, 0], [2, 0], [2, 4], [0, 4]], [TRI]: [[0, 0], [2, 0], [0, 4]], [HAL]: rng(0, 24).map((i) => [2 * Math.sin((Math.PI * i) / 24), 2 - 2 * Math.cos((Math.PI * i) / 24)]) };
const revolve = {
  tab: 'المجسمات الدورانية', head: 'دوّر الشكل حول المحور', dots: [], v: [['s', [REC, TRI, HAL], REC, 'الشكل المستوي', undefined, ''], TURN],
  solid: ({ s, turn }) => {
    const pr = PROF[s], at = (a) => pr.map(([r, y]) => [r * Math.cos(rad(a)), y, r * Math.sin(rad(a))]), line = (f, c) => f.map((a, i) => ({ edge: [a, f[(i + 1) % f.length]], color: c, w: 1.6 })), F = at(0), N = pr.length, along = (v) => { const t = v * (N - 1), i = Math.min(N - 2, Math.floor(t)), k = t - i; return [pr[i][1] + (pr[i + 1][1] - pr[i][1]) * k, pr[i][0] + (pr[i + 1][0] - pr[i][0]) * k]; };
    const sk = s === HAL ? [{ skin: spin(along, 'y', turn), color: BLUE, op: 0.32, nu: 48, nv: 24 }] : pr.slice(0, -1).map((a, i) => ({ skin: spin((v) => [a[1] + (pr[i + 1][1] - a[1]) * v, a[0] + (pr[i + 1][0] - a[0]) * v], 'y', turn), color: BLUE, op: 0.32, nu: 48 }));
    return [{ edge: [[0, -0.8, 0], [0, 4.9, 0]], color: GREEN, w: 1.6 }, { at: [0, 5.2, 0], s: 'محور الدوران', color: GREEN }, { edge: [[-2, 0, 0], [-1.99, 0, 0]], color: '#FFFFFF', w: 0.01 }, { edge: [[0, 0, 2], [0, 0, 1.99]], color: '#FFFFFF', w: 0.01 }, { face: F, color: RED, op: 0.45 }, ...line(F, RED), ...(turn ? [...sk, { face: at(turn), color: RED, op: 0.3 }] : [])];
  },
  eq: ({ s, turn }) => (turn === 360 ? `المجسم الناتج: ${MADE[s]}` : turn ? `دار $${turn}^\\circ$ من $360^\\circ$` : 'لم يدُر بعد'),
  say: ({ s }) => [`الشكل الأحمر ${s}، وهو يدور حول المحور الأخضر.`, s === REC ? 'عرض المستطيل يصبح نصف قطر القاعدة، وطوله يصبح ارتفاع الأسطوانة.' : s === TRI ? 'ساق المثلث على المحور تصبح ارتفاع المخروط، والساق الأخرى نصف قطر القاعدة، والوتر هو الارتفاع الجانبي.' : 'قطر نصف الدائرة يقع على المحور، فينتج عن الدورة الكاملة كرة لها نصف القطر نفسه.'],
  goals: [{ q: 'كوّن كرة كاملة.', ok: (p) => p.s === HAL && p.turn === 360 }, { q: 'كوّن مخروطًا كاملًا.', ok: (p) => p.s === TRI && p.turn === 360 }, { q: 'كوّن نصف أسطوانة.', ok: (p) => p.s === REC && p.turn === 180, hint: 'نصف الدورة يساوي $180^\\circ$.' }],
  hint: 'اختر الشكل المستوي أولًا، ثم اسحب الشريط.',
};

const ball = {
  head: 'الكرة: حجمها ومساحة سطحها', dots: [], v: [['r', rng(1, 6), 4, 'نصف القطر']],
  solid: ({ r }) => { const S = [[-6, 0, -6], [6, 0, -6], [6, 0, 6], [-6, 0, 6]], c = (x, y, z) => [x, y + r, z]; return [{ skin: (u, v) => c(r * Math.sin(Math.PI * v) * Math.cos(2 * Math.PI * u), -r * Math.cos(Math.PI * v), r * Math.sin(Math.PI * v) * Math.sin(2 * Math.PI * u)), color: BLUE, op: 0.34, nu: 48, nv: 28 }, { skin: (u, v) => c(...disk(r, 0)(u, v)), color: RED, op: 0.35, nu: 48 }, ...ring((u) => c(...disk(r, 0)(u, 1)), RED, 1.4), { edge: [c(0, 0, 0), c(r, 0, 0)], color: GREEN, w: 1.8 }, { at: c(r / 2, 0, 0), s: `$r=${r}$`, color: GREEN }, ...edges(S, [[0, 1], [1, 2], [2, 3], [3, 0]], '#C9D2E4', 0.7), { edge: [[0, 0, 0], [0, 12, 0]], color: '#FFFFFF', w: 0.01 }]; },
  eq: ({ r }) => `$V=${pi((4 * r ** 3) / 3)},\\quad S.A=${4 * r * r}\\pi$`,
  say: ({ r }) => [`الدائرة الكبرى (الحمراء) مساحتها $\\pi r^2=${pi(r * r)}$`, `مساحة السطح تساوي $4$ دوائر كبرى: $S.A=4\\pi(${r})^2=${4 * r * r}\\pi$`, `الحجم: $V=\\frac{4}{3}\\pi(${r})^3=${pi((4 * r ** 3) / 3)}$`],
  goals: [{ q: 'اجعل حجم الكرة $288\\pi$.', ok: (p) => p.r === 6, hint: '$\\frac{4}{3}r^3=288$، إذن $r^3=216$.' }, { q: 'اجعل مساحة السطح $16\\pi$.', ok: (p) => p.r === 2, hint: '$4r^2=16$' }, { q: 'جد $r$ التي يتساوى عندها عددا الحجم ومساحة السطح.', ok: (p) => p.r === 3, hint: 'حلّ $\\frac{4}{3}r^3=4r^2$.' }],
};

const wire = (f, color) => Array.from({ length: 24 }, (_, i) => ({ edge: [f(i / 24), f((i + 1) / 24)], color, w: 1.6 }));
const aboutx = {
  head: 'دوران المنطقة أسفل $y=2\\sqrt{x}$ حول المحور $x$', dots: [], v: [TURN, ['b', rng(1, 4), 4, 'أين تنتهي المنطقة']],
  solid: ({ turn, b }) => { const g = (v) => [b * v * v, 2 * Math.sqrt(b) * v], flat = (a) => ({ skin: (u, v) => { const [x, y] = g(u), c = rad(a); return [x, y * v * Math.cos(c), y * v * Math.sin(c)]; }, color: RED, op: 0.45, nu: 24 }), R = 2 * Math.sqrt(b); return [flat(0), ...wire((v) => [g(v)[0], g(v)[1], 0], RED), { edge: [[-0.8, 0, 0], [5.4, 0, 0]], color: INK, w: 1.2 }, { edge: [[0, -4.4, 0], [0, 4.8, 0]], color: GREY, w: 0.8 }, { at: [5.7, 0, 0], s: '$x$', color: INK }, { at: [0, 5.1, 0], s: '$y$', color: INK }, { at: [b, 0, 0], s: `$${b}$`, color: INK }, ...(turn ? [flat(turn), { skin: spin(g, 'x', turn), color: BLUE, op: 0.3, nu: 48 }, { skin: (u, v) => { const a = rad(turn * u); return [b, R * v * Math.cos(a), R * v * Math.sin(a)]; }, color: BLUE, op: 0.3, nu: 40 }] : [])]; },
  eq: ({ turn, b }) => (turn === 360 ? `$V=${2 * b * b}\\pi$` : `بعد $${turn}^\\circ$: الحجم $${turn ? pi((2 * b * b * turn) / 360) : 0}$`),
  say: ({ b }) => ['كل ارتفاع $y$ يصبح نصف قطر دائرة مساحتها $\\pi y^2$.', 'نربّع: $y^2=(2\\sqrt{x})^2=4x$', `للدورة الكاملة: $V=\\int_0^{${b}}\\pi(4x)\\,dx=\\pi\\left[2x^2\\right]_0^{${b}}=${2 * b * b}\\pi$`],
  goals: [{ q: 'كوّن المجسم الكامل الذي حجمه $18\\pi$.', ok: (p) => p.turn === 360 && p.b === 3, hint: '$2b^2=18$، ثم أكمل الدورة إلى $360^\\circ$.' }, { q: 'كوّن المجسم الكامل الذي حجمه $8\\pi$.', ok: (p) => p.turn === 360 && p.b === 2, hint: '$2b^2=8$' }],
};

/* محاور الرياضيات: z إلى أعلى، و x نحو الناظر، و y إلى اليمين */
const M3 = (x, y, z) => [y, z, x];
const axes3 = (n) => [[[-n, 0, 0], [n, 0, 0], 'x'], [[0, -n, 0], [0, n, 0], 'y'], [[0, 0, -n], [0, 0, n], 'z']].flatMap(([a, b, s]) => [{ edge: [M3(...a), M3(...b)], color: GREY, w: 1 }, { at: M3(...b.map((v) => v * 1.1)), s: `$${s}$`, color: INK }]);
const AXV = ['منظور', 'من x', 'من y', 'من أعلى'];
const ijk = (x, y, z) => [[x, '\\hat{i}'], [y, '\\hat{j}'], [z, '\\hat{k}']].filter(([v]) => v).map(([v, u], i) => (v < 0 ? '-' : i ? '+' : '') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + u).join('') || '\\vec{0}';
const vec3 = {
  head: 'متجه في الفضاء: $\\vec{v}=\\langle x,y,z\\rangle$', dots: [], views: AXV, v: [['x', rng(-4, 4), 2, 'على المحور $x$'], ['y', rng(-4, 4), 3, 'على المحور $y$'], ['z', rng(-4, 4), 4, 'على المحور $z$']],
  solid: ({ x, y, z }) => { const O = [0, 0, 0], A = M3(x, 0, 0), B = M3(x, y, 0), P = M3(x, y, z); return [...axes3(5), { face: [M3(-4, -4, 0), M3(4, -4, 0), M3(4, 4, 0), M3(-4, 4, 0)], color: GREY, op: 0.08 }, { face: [O, B, P], color: RED, op: 0.2 }, { edge: [O, A], color: RED, w: 1.8 }, { edge: [A, B], color: GREEN, w: 1.8 }, { edge: [B, P], color: PURPLE, w: 1.8 }, { edge: [O, B], color: GREY, w: 1 }, { edge: [O, P], color: BLUE, w: 2.6 }, { at: P, s: `$(${x},${y},${z})$`, color: BLUE }]; },
  eq: ({ x, y, z }) => `$|\\vec{v}|=${sq(x * x + y * y + z * z)}$`,
  say: ({ x, y, z }) => [`من نقطة الأصل: $${x}$ على $x$ (الأحمر)، ثم $${y}$ بموازاة $y$ (الأخضر)، ثم $${z}$ إلى ${z < 0 ? 'أسفل' : 'أعلى'} بموازاة $z$ (البنفسجي).`, `بدلالة متجهات الوحدة: $\\vec{v}=${ijk(x, y, z)}$`, `المقدار: $|\\vec{v}|=\\sqrt{${[x, y, z].map((v) => (v < 0 ? `(${v})` : v) + '^2').join('+')}}=${sq(x * x + y * y + z * z)}$`],
  goals: [{ q: 'ارسم المتجه $\\vec{v}=3\\hat{i}-2\\hat{j}+\\hat{k}$.', ok: (p) => p.x === 3 && p.y === -2 && p.z === 1 }, { q: 'اجعل $|\\vec{v}|=3$ دون أن يكون أي إحداثي صفرًا.', ok: (p) => p.x * p.y * p.z !== 0 && p.x ** 2 + p.y ** 2 + p.z ** 2 === 9, hint: 'تحتاج ثلاثة مربعات كاملة مجموعها $9$.' }, { q: 'ارسم متجهًا في المستوى $xy$ مقداره $5$.', ok: (p) => p.z === 0 && p.x ** 2 + p.y ** 2 === 25, hint: 'في المستوى $xy$ يكون $z=0$. استعمل $3$ و $4$.' }],
  hint: 'معامل $\\hat{i}$ هو $x$، ومعامل $\\hat{j}$ هو $y$، ومعامل $\\hat{k}$ هو $z$.',
};
const line3 = {
  head: '$\\vec{r}=\\langle 1,0,2\\rangle+t\\langle 1,2,1\\rangle$', dots: [], views: AXV, v: [['t', rng(-2, 2, 0.5), 0, 'المتغيّر الوسيط']],
  solid: ({ t }) => { const at = (k) => M3(1 + k, 2 * k, 2 + k), P = at(t), R0 = at(0); return [...axes3(5), { face: [M3(-4, -5, 0), M3(4, -5, 0), M3(4, 5, 0), M3(-4, 5, 0)], color: GREY, op: 0.1 }, { edge: [at(-2.6), at(2.6)], color: BLUE, w: 1.6 }, { edge: [[0, 0, 0], R0], color: GREEN, w: 2 }, ...(t ? [{ edge: [R0, P], color: RED, w: 3 }] : []), { edge: [[0, 0, 0], P], color: PURPLE, w: 2 }, { at: R0, s: '$\\vec{r}_0$', color: GREEN }, { at: P.map((v, i) => v + [0, 0.7, 0][i]), s: `$(${[1 + t, 2 * t, 2 + t].map(num).join(',')})$`, color: PURPLE }]; },
  eq: ({ t }) => `عند $t=${num(t)}$: $(${[1 + t, 2 * t, 2 + t].map(num).join(',')})$`,
  say: ({ t }) => ['نصل أولًا إلى النقطة $(1,0,2)$ بمتجه الموقع $\\vec{r}_0$ (الأخضر).', t ? `ثم نمشي $${num(t)}$ من متجه الاتجاه $\\langle 1,2,1\\rangle$ (الأحمر)${t < 0 ? '، والإشارة السالبة تعني الاتجاه المعاكس' : ''}.` : '$t=0$، فنبقى عند هذه النقطة.', `$x=1${plus(t) || '+0'}$، $y=${num(2 * t)}$، $z=2${plus(t) || '+0'}$`],
  goals: [{ q: 'جد النقطة على المستقيم التي فيها $y=4$.', ok: (p) => p.t === 2, hint: '$2t=4$' }, { q: 'هل تقع $(0,-2,1)$ على المستقيم؟ جد قيمة $t$.', ok: (p) => p.t === -1, hint: '$1+t=0$. ثم تأكّد من $y$ و $z$.' }, { q: 'أين يقطع المستقيم المستوى $xy$؟', ok: (p) => p.t === -2, hint: 'في المستوى $xy$ يكون $z=0$، إذن $2+t=0$.' }],
  hint: 'اكتب $x=1+t$ و $y=2t$ و $z=2+t$، ثم حلّ.',
};
export const SOLIDS = { diagonal, baseangle, pyramid, cubes, slice, revolve, ball, aboutx, vec3, line3 };
