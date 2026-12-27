/* سؤال جديد على المهارة نفسها، بأرقام جديدة في كل مرة. الصف الثامن، الوحدة 1، الدرس 5: النسبة المئوية.
   make() -> { q, v, tol, a, st: [[الحساب, السبب]], tr: [[جواب خاطئ شائع, أين الخطأ]] } — النص بصيغة rich() في الموقع */
const pick = (a) => a[Math.floor(Math.random() * a.length)], between = (a, b, step = 1) => a + step * Math.floor(Math.random() * (Math.floor((b - a) / step) + 1));
const cl = (x) => +x.toFixed(8), whole = (x) => Math.abs(x - Math.round(x)) < 1e-7, cents = (x) => whole(x * 100);
/** Keep making numbers until they are fair (whole people, exact money). */
const until = (make, ok) => { for (let i = 0; i < 4000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers'); };
/** What the student typed, as a number: 1,250.50 · 1 250 · JD 12 · 35% · 3/4 · ٢٥ */
export function readNumber(t) {
  let s = String(t || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.').replace(/[−–—]/g, '-').replace(/^.*=/, '');
  s = s.replace(/[^\d.,/\-]/g, '').replace(/[.,/-]+$/, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(/,/g, '.'); if (!/^-?(\d+\.?\d*|\.\d+)(\/\d+\.?\d*)?$/.test(s)) return null;
  const [a, b] = s.split('/'); return b ? +a / +b : +a;
}
/** { ok } or { ok: false, why }: why names the usual mistake, when his number shows which one he made. */
export function mark(x, t) {
  const n = readNumber(t); if (n === null) return null; const near = (v) => Math.abs(Math.abs(n) - v) <= x.tol + 1e-9;
  if (near(x.v)) return { ok: true }; const m = (x.tr || []).find(([v]) => Math.abs(v - x.v) > 2 * x.tol && near(v)); return { ok: false, why: m ? m[1] : '' };
}
const t = (x) => String(cl(x)), J = (x) => (whole(x) ? t(x) : x.toFixed(2)), up = (d) => (d ? d === 'up' : Math.random() < 0.5);
const MAKE = {
  of() {
    const T = pick([['أجد $P\\%$ من العدد $N$.', '', [120, 150, 250, 300, 0.5, 0.2, 35, 45, 12], 20, 2000, 20, cents], ['عدد طلبة مدرسة $N$، ويشترك $P\\%$ منهم في النادي العلمي. ما عدد المشتركين؟', '', [15, 24, 35, 45, 60], 200, 1200, 20, whole], ['كتلة محلول $N$ g، ونسبة الملح فيه $P\\%$. ما كتلة الملح؟', ' g', [4, 6, 12, 15, 18, 25], 50, 900, 10, cents]]);
    const [N, P] = until(() => [between(T[3], T[4], T[5]), pick(T[2])], ([a, p]) => T[6](a * p / 100)), v = cl(N * P / 100), m = cl(P / 100);
    return { q: T[0].replace('N', t(N)).replace('P', t(P)), v, tol: 0.0004, a: `$${t(v)}$${T[1]}`, st: [[`${t(P)}\\%=${t(P)}\\div100=${t(m)}`, 'أحوّل النسبة إلى عدد عشري'], [`${t(m)}\\times${t(N)}=${t(v)}`, 'أضرب في العدد']], tr: [[cl(P * N), `ضربت في $${t(P)}$. حوّل النسبة أولًا: $${t(P)}\\%=${t(m)}$.`], [cl(N / P), 'قسمت على النسبة. لإيجاد نسبة من عدد نضرب.'], [cl(v * 10), 'راجع مكان الفاصلة العشرية: النسبة المئوية تُقسم على $100$.'], [cl(v / 10), 'راجع مكان الفاصلة العشرية: النسبة المئوية تُقسم على $100$.']] };
  },
  change(d) {
    const u = up(d), T = pick(u ? [['راتب موظف $N$ JD، وزاد بنسبة $P\\%$. ما راتبه الجديد؟', 1, 300, 1200], ['عدد سكان قرية $N$، وزاد بنسبة $P\\%$. ما عددهم الآن؟', 0, 1200, 9000], ['ثمن تذكرة سفر $N$ JD، وارتفع بنسبة $P\\%$. ما ثمنها الجديد؟', 1, 80, 600]] : [['ثمن حقيبة $N$ JD، وعليها تخفيض نسبته $P\\%$. ما ثمنها بعد التخفيض؟', 1, 20, 160], ['ثمن سيارة $N$ JD، ونقص بنسبة $P\\%$ بعد سنة. ما ثمنها الآن؟', 1, 6000, 30000], ['عدد زوار متحف في شهر $N$، ونقص في الشهر التالي بنسبة $P\\%$. ما عددهم في الشهر التالي؟', 0, 800, 6000]]);
    const [N, P] = until(() => [between(T[2], T[3], T[3] > 2000 ? 100 : 20), pick([5, 8, 12, 15, 18, 22, 25, 35])], ([b, p]) => (T[1] ? cents : whole)(b * p / 100)), c = cl(N * P / 100), v = cl(u ? N + c : N - c), R = u ? 100 + P : 100 - P, m = cl(R / 100);
    return { q: T[0].replace('N', t(N)).replace('P', t(P)), v, tol: 0.004, a: `$${J(v)}$${T[1] ? ' JD' : ''}`, st: [[`100\\%${u ? '+' : '-'}${P}\\%=${R}\\%`, 'الجديد نسبةً إلى الأصلي'], [`${t(m)}\\times${t(N)}=${t(v)}`, 'أضرب في العدد الأصلي']], tr: [[c, `هذا مقدار ${u ? 'الزيادة' : 'النقصان'} فقط. ${u ? 'اجمعه مع' : 'اطرحه من'} $${t(N)}$.`], [cl(u ? N - c : N + c), `الكمية ${u ? 'زادت' : 'نقصت'}. راجع: هل تجمع أم تطرح؟`]] };
  },
  percent(d) {
    const u = up(d), T = pick(u ? ['كان ثمن كتاب $A$ JD، فأصبح $B$ JD. ما النسبة المئوية للزيادة؟', 'كان عدد أعضاء نادٍ $A$، فأصبح $B$. ما النسبة المئوية للزيادة؟', 'كان إيجار محل في الشهر $A$ JD، فأصبح $B$ JD. ما النسبة المئوية للزيادة؟'] : ['كان ثمن هاتف $A$ JD، فأصبح $B$ JD. ما النسبة المئوية للنقصان؟', 'كان عدد ركاب قطار يوم الأحد $A$، وأصبح يوم الاثنين $B$. ما النسبة المئوية للنقصان؟']), k0 = T.includes('كتاب') ? 8 : 60, k1 = T.includes('كتاب') ? 40 : 600;
    const nice = Math.random() < 0.6, [A, B] = nice ? until(() => { const a = between(k0, k1), p = between(5, 60); return [a, cl(a * (1 + (u ? p : -p) / 100))]; }, ([, b]) => whole(b)) : until(() => { const a = between(k0 + 1, k1), k = between(1, Math.max(2, Math.floor(a * 0.5))); return [a, u ? a + k : a - k]; }, ([a, b]) => { const x = Math.abs(b - a) / a * 1000; return !whole(x) && Math.abs((x % 1) - 0.5) > 0.08; });
    const D = Math.abs(B - A), v = D / A * 100, w = nice ? cl(v) : +v.toFixed(1), W = u ? 'الزيادة' : 'النقصان';
    return { q: T.replace('$A$', `$${A}$`).replace('$B$', `$${B}$`) + (nice ? '' : ' أقرّب إلى منزلة عشرية واحدة.'), v, tol: nice ? 0.004 : 0.051, a: `$${w}\\%$`, st: [[`${Math.max(A, B)}-${Math.min(A, B)}=${D}`, `مقدار ${W}`], [`\\frac{${D}}{${A}}\\times100\\%${nice ? '=' : '\\approx'}${w}\\%`, 'أقسم على القيمة الأصلية']], tr: [[D / B * 100, `قسمت على القيمة الجديدة $${B}$. اقسم على القيمة الأصلية $${A}$.`], [B / A * 100, `هذه نسبة الجديد إلى الأصلي. المطلوب ${W} فقط.`], [D, `هذا مقدار ${W}. اقسمه على $${A}$ ثم اضرب في $100\\%$.`]] };
  },
  reverse(d) {
    const u = up(d), T = pick(u ? [['زاد راتب ليلى بنسبة $P\\%$ فأصبح $G$ JD. كم كان راتبها قبل الزيادة؟', 1, 300, 1200], ['يبيع تاجر ثلاجة بسعر $G$ JD، ويربح $P\\%$ من سعر التكلفة. ما سعر التكلفة؟', 1, 100, 700], ['زاد عدد طلبة مدرسة بنسبة $P\\%$ فأصبح $G$. كم كان عددهم؟', 0, 200, 1200]] : [['ثمن حذاء بعد تخفيض نسبته $P\\%$ هو $G$ JD. ما ثمنه الأصلي؟', 1, 20, 100], ['نقص عدد العمال في مصنع بنسبة $P\\%$ فأصبح $G$. كم كان عددهم؟', 0, 100, 900], ['نقص ثمن سيارة بنسبة $P\\%$ فأصبح $G$ JD. كم كان ثمنها؟', 1, 6000, 30000]]);
    const [N, P] = until(() => [between(T[2], T[3], T[3] > 2000 ? 200 : 20), pick([5, 8, 12, 15, 20, 25, 30, 35, 45])], ([b, p]) => (T[1] ? cents : whole)(b * p / 100)), R = u ? 100 + P : 100 - P, m = cl(R / 100), g = cl(N * m);
    return { q: T[0].replace('P', t(P)).replace('$G$', `$${J(g)}$`), v: N, tol: 0.004, a: `$${t(N)}$${T[1] ? ' JD' : ''}`, st: [[`100\\%${u ? '+' : '-'}${P}\\%=${R}\\%`, 'الجديد نسبةً إلى الأصلي'], [`${t(m)}x=${J(g)}`, '$x$ هو العدد الأصلي'], [`x=\\frac{${J(g)}}{${t(m)}}=${t(N)}`, `أقسم الطرفين على $${t(m)}$`]], tr: [[cl(g * (1 - (u ? P : -P) / 100)), `حسبت $${P}\\%$ من العدد الجديد. النسبة من العدد الأصلي، فاقسم على $${t(m)}$.`], [cl(g * m), `ضربت في $${t(m)}$. لتعود إلى الأصلي اقسم عليه.`], [cl(g * P / 100), `هذه $${P}\\%$ من العدد الجديد. فكّر: $${J(g)}$ يمثّل $${R}\\%$ من الأصلي.`]] };
  },
};
const SKILL = { '8-t1-1-5': { 'إيجاد النسبة المئوية لعدد': 'of', 'الزيادة والنقصان بنسبة مئوية': 'change', 'النسبة المئوية للتغير': 'percent', 'النسبة المئوية العكسية': 'reverse' } };
export const has = (lesson, skill) => !!(SKILL[lesson] || {})[skill];
export const lessons = Object.keys(SKILL);
/** text: the solution of the original question. It shows if the amount goes up or down, so the new question matches. */
export function maker(lesson, skill, text) {
  const k = (SKILL[lesson] || {})[skill]; if (!k) return null; const s = String(text || ''), dn = /100\\?\\%-|النقصان|تخفيض|0\.\d+x/.test(s), uo = /100\\?\\%\+|الزيادة|قبل الزيادة|1\.\d+x/.test(s), d = dn && !uo ? 'down' : uo && !dn ? 'up' : undefined;
  let old = ''; return () => { let x; for (let i = 0; i < 9; i++) { x = MAKE[k](d); if (x.q !== old) break; } old = x.q; return x; };
}
export const _all = MAKE;
