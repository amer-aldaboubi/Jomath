/* ===== which makers belong to which skill ===== */
const L = (s) => s.split(' ');
/** A+ Maths Hub: the name of the idea */
export const IDEA = Object.fromEntries(`Order of operations and negative numbers=ops|Factors, multiples and primes=hcf lcm|Fractions: show your steps=fracadd fracmul|Recurring decimals to fractions=recur|Product of prime factors=primes|HCF and LCM=hcf lcm|Index laws=index indexc|Find the missing power=misspow|Rounding and estimating=estim|Money, time and units=money|Negative and fractional powers=fracpow|Simplify surds=surd surdadd|Remove the surd from the bottom=ration ration2|Standard form: read, write and compare=sfwrite|Calculate in standard form=sfcalc|Upper and lower bounds=bound|Bounds in a calculation=boundcalc|A suitable degree of accuracy=accur|Fractions, decimals and percentages=fdp|Ratio with fractions and percentages=ratiofr|Recipes, best buys, exchange rates and scales=recipe|Share in a ratio=share sharediff|Join two ratios=join3|Direct proportion=direct|Inverse proportion=inverse|Change units of length and area=units|Speed, distance and time=speed|Change the units of speed=convsp|Density=density|Pressure=pressure|Travel graphs and conversion graphs=travel|Simplify and substitute=subst like|Expand brackets=expand1 expand2 cubicx|Factorise=facgcf fac1 fac2 diffsq|Add and subtract algebraic fractions=afadd|Simplify, multiply and divide algebraic fractions=afsimp afmul|Use and write a formula=formula subst|Change the subject=subject|Change the subject: the letter appears twice=subject2|Linear equations=lin1 lin2 linfr|Make an equation from a problem=word1|Simultaneous equations: two lines=sim simword|Simultaneous equations: a line and a curve=simquad|Quadratics: solve by factorising=quadfac|Quadratics: use the formula=quadform|Complete the square=csq vertex|Quadratics: “hence” with the square=vertex|Make a quadratic from a problem=quadword|Solve inequalities and use number lines=ineq ineqdbl|Regions on a graph=region|Quadratic inequalities=quadineq|The nth term=nth|Sum of an arithmetic series=apsum|Harder sums: two facts, or part of a series=ap2|Functions: values, domain and range=fval domain|Composite functions=compv compx|Inverse functions=inv|Inverse of a quadratic=invq|Midpoint, gradient and length=mid grad dist|Straight lines: y = mx + c=line line2 gradform icept|Parallel and perpendicular lines=para perp|Draw a curve from a table=table|Know the shape of a graph=shape|Move and stretch graphs=gtrans|Use a graph to solve an equation=graphline|Gradient of a curve: draw a tangent=tangr|Differentiate and find the gradient=diff diffn gradat|Turning points=turn nature|Biggest and smallest values=optbox minmax|Motion: s, v and a=motion rest|Set symbols and lists=sets|Venn diagrams with two circles=venn2|Venn diagrams with three circles=venn3|Angles on lines and parallel lines=parang vertang|Angles in triangles, with algebra=triang isos|Angles in polygons=polygon|Quadrilaterals=quadang|Circle theorems: angles=circtheo|Tangents and the alternate segment=altseg tanlen|Chords that cross=chord|Pythagoras=pyth|Right-angled trigonometry=trigside trigang|Angles of elevation and depression=elev|Sine rule=sinrule sinang|Cosine rule=cosrule cosang|Area of a triangle: ½ab sin C=areasin areafind|Pythagoras in 3D=cuboid|Angle between a line and a flat surface=linepl|Bearings=bearing bear2|Area of flat shapes=area2|Circles and semicircles=circle|Arcs and sectors=sector|Segments=segment|Volume of prisms and cylinders=volpr|Surface area=surf|Cones, pyramids and spheres=cone sphere|Joined solids and frustums=joined|Similar shapes: lengths=simlen|Similar shapes: areas and volumes=simav|Congruent shapes and symmetry=congr|Rotate, reflect, translate and enlarge=transf|Describe a transformation=transd|Column vectors and length=vecadd veclen vecab|Vector paths=vecpath|Vectors: straight lines and ratios=vecpath veccoll|Mean, median, mode and range=mean|Problems with the mean=meanprob|Frequency tables=freq gmean|Quartiles and spread=quart|Cumulative frequency=cumf|Pie charts, bar charts and pictograms=pie|Two-way tables=twoway|Draw a histogram=hist|Read a histogram=hist|List all the outcomes=outcomes|Probabilities add up to 1=sum1|Tree diagrams=tree|“At least one”=atleast|Without replacement=worep|Probability with algebra=probalg|Probability from a Venn diagram=venn2 cond
Surds: simplify and rationalise=surd ration ration2 surdexp|Equations with powers=expeq expq|Log laws and log equations=loglaw logeq logval|Change of base=chbase|Graphs of aˣ and log x=expval|Sigma notation=sigma|Complete the square: greatest and least values=minmax csq|The discriminant: how many roots=disc discp|Sum and product of roots=rootsum|Make an equation with new roots=newroot|Sketch and study a curve=turn asym|Factor theorem and remainder theorem=remain factorc|Divide, factorise and solve a cubic=cubic polydiv|Linear and quadratic inequalities=quadineq ineq|Regions and linear programming=linprog region|Asymptotes and crossing points=asym|Draw a graph and solve an equation with a line=graphline|Arithmetic series=apterm apsum ap2|Geometric series=gpterm gpsum|Sum to infinity=gpinf|Find n with logs=geon|Expand: n is a positive whole number=binco|Expand: n is negative or a fraction=binneg|Change (a + bx)ⁿ first=binfac|Multiply expansions=binmul|Use an expansion for an approximate value=approx|Position vectors, length and unit vectors=vecunit veclen vecab|Parallel vectors and points on one line=vecpar veccoll|Where two lines cross=veccross|Show a shape with vectors=vecpar vecab|Distance, midpoint and gradient=dist mid grad|Equation of a line=line line2|Divide a line in a ratio=divline|Area from coordinates=areaco|Product, quotient and chain rule=product quotient chain diffsp|Tangents and normals=tangent normal|Connected rates of change=rates|Small changes=small|Show that: differentiate twice=second|Area between two graphs=areabt|Volume: turn about the x-axis=volx|Volume: turn about the y-axis=voly|Integrate: the rules=integ intsp|Area under a curve=areauc|Differentiate: s to v to a=motion|Integrate: a to v to s=intmot|At rest, and total distance=rest|Radians, arcs and sectors=radc arcrad sectri|Exact values and trig graphs=exact trigenq|Sine rule, cosine rule and area=sinrule cosrule cosang areasin|3D problems=cuboid linepl|Basic identities: sin²θ + cos²θ = 1, tan θ=trigsimp trigrest|Compound and double angles=compang dblang|Solve trig equations=trigeq trigquad
Types of data=model|Mean, median and mode=mean gmean|Variance and standard deviation=sd sdsum|Coding=coding|Quartiles and interpolation=interp|Stem and leaf diagrams=quart|Box plots and outliers=outlier|Histograms=hist|Skewness and comparing data=skew|Venn diagrams=venn2|The addition rule=addrule|Conditional probability=cond|Independent and mutually exclusive events=indep mutex|Scatter diagrams and the two variables=rsay|Sxx, Syy, Sxy and r=sxx pmcc|What r tells you=rsay|The regression line=regr|Use the line and explain it=reguse|Coding with r and the line=regcode|Probability distributions=dfind|The running total F(x)=dF|E(X) and Var(X)=dE|E(aX + b) and Var(aX + b)=dlin|Discrete uniform distribution=dunif|Two values, games and sums=dtwo|Standardise: find a probability=norm|Find a value from a percentage=norminv|Find μ or σ=normmu|Normal with other probability rules=normtwo
Laws of indices=index fracpow|Indices with unknown constants=misspow|Simplifying surds=surd surdadd|Rationalising the denominator=ration ration2|Curve and line intersections=simquad|Completing the square=csq|Sketching quadratic curves=vertex|Quadratic problems with turning points=vertex minmax|Discriminant and number of roots=disc discp|Solving polynomial equations=quartic cubicf|Simultaneous equations=sim simquad|Substitution to solve equations=quartic expq|Forming and solving equations=quadword|Sketching polynomial curves=cubic|Transformations of graphs=gtrans|Reciprocal graphs and asymptotes=asym|Intersections, roots and inequalities from graphs=simquad quadineq|Finding equations from graphs=line2|Equation of a straight line=line line2|Intersections and areas of triangles=triarea|Regions and inequalities=region|Lines meeting curves=simquad meet|Midpoints, distances and shapes=mid dist|Arc length and sector area=arcrad|Sectors combined with triangles=sectri|Sine and cosine rules=sinrule cosrule cosang|Area of a triangle=areasin|Key points of sine and cosine curves=trigenq|Tangent graph and asymptotes=trigsym|Transformations of trig graphs=trigenq|Symmetry and related angles=trigsym|Equation of a tangent=tangent|Gradient and stationary conditions=gradat turn gradpt|Equation of a normal=normal|Differentiating powers of x=diff diffn|Second derivatives and intersections=second|Integrating powers of x=integ|Tangents and normals with integration=initc tangent|Finding f(x) from f'(x) and a point=initc|Expanding before integrating=integ|Unknown constants in f'(x)=initc|Models in squared form=squared|Linear models=formula`.split(/[|\n]/).map((l) => { const i = l.lastIndexOf('='); return [l.slice(0, i), L(l.slice(i + 1))]; }));
/** JOMATH: lesson -> its makers; then «part of the skill name = makers», and «-» for a skill that has no numbers to check (a proof, a drawing) */
const J = {}; `7-t1-1-1 rational frac2dec
7-t1-1-2 frac2dec
7-t1-1-3 fraccmp
7-t1-1-4 fracadd
7-t1-1-5 fracmul
7-t1-1-6 back
7-t1-2-1 index zeroneg
7-t1-2-2 ops
7-t1-2-3 subst
7-t1-2-4 like
7-t1-2-5 expand1 expand2
7-t1-2-6 square
7-t1-3-1 lin1 lin2
7-t1-3-2 recur
7-t1-3-3 nth
7-t1-4-1 vertang
7-t1-4-2 parang
7-t1-4-3 triang exttri
7-t1-4-4 polygon
7-t1-4-5 rot
8-t1-1-1 sqrt sqeq | حل معادلات=sqeq
8-t1-1-2 surd rootest | تقدير=rootest | تبسيط=surd surdadd
8-t1-1-3 pyth | عكس=pythconv
8-t1-1-4 rational
8-t1-2-1 facgcf | تجميع=facgrp | العامل المشترك الأكبر=facgcf hcf
8-t1-2-2 fac1
8-t1-2-3 fac2
8-t1-2-4 facsq diffsq | المربع الكامل=facsq | فرق=diffsq | الفرق=diffsq
8-t1-3-1 icept
8-t1-3-2 grad
8-t1-3-3 line gradform
8-t1-3-4 line line2
8-t1-3-5 para perp | موازٍ=para | عمودي=perp | تحديد=paraq
8-t1-4-1 congr congx | برهان=- | الأجزاء=congx
8-t1-4-2 congr congx | برهان=- | الأجزاء=congx
8-t1-4-3 isos | البرهان=-
8-t2-5-1 ineqword
8-t2-5-2 ineqadd
8-t2-5-3 ineqmul
8-t2-5-4 ineq | حياتية=ineqwd
8-t2-6-1 sim nsol | عدد حلول=nsol | حياتية=simword
8-t2-6-2 sim | كتابة=simword
8-t2-6-3 sim | كتابة=simword
8-t2-7-1 parang | إثبات=-
8-t2-7-2 quadang | إثبات=-
8-t2-7-3 quadang | إثبات=-
8-t2-7-4 rectprop | إثبات=-
8-t2-7-5 simlen | إثبات=-
8-t2-7-6 dilat | رسم=-
8-t2-8-1 unitcube | رسم=- | الرسم=-
8-t2-8-2 volpr solidrev | المنشور=volpr | الدوراني=solidrev | التماثل=- | المقطع=-
8-t2-8-3 sphere joined | مركب=joined
8-t2-9-1 quart outlier | المتطرفة=outlier | ذي العارضتين=quart
8-t2-9-2 pie | المضللة=- | اختيار=-
8-t2-9-3 outcomes
8-t2-9-4 tree
9-t1-1-1 intvl | السرد=sets | تصنيف=sets
9-t1-1-2 cmpd
9-t1-1-3 ineq2 | تمثيل=-
9-t1-2-1 fval domain | المجال=rel domain | المتصل=model
9-t1-2-2 travel
9-t1-2-3 vertex minmax | العظمى=minmax | بيانيًا=-
9-t1-2-4 gtrans vertex | بصيغة الرأس=csq
9-t1-3-1 quadfac disc | عدد جذور=disc
9-t1-3-2 quadfac quadword | حياتية=quadword | الجذر=sqeq
9-t1-3-3 csq
9-t1-3-4 quadform disc | المميز=disc discp
9-t1-4-1 dist mid | المسافة بين=dist | المنتصف=mid midend | منتصف=mid
9-t1-4-2 ptline
9-t2-5-1 midseg | برهان=-
9-t2-5-2 bisec
9-t2-5-3 centroid
9-t2-5-4 trigratio trigang | قياس زاوية=trigang
9-t2-5-5 trigside elev trigang | قياس زاوية=trigang | الارتفاع=elev | طول=trigside
9-t2-6-1 zeroneg indexc | الصفرية=zeroneg | ضرب=index indexc
9-t2-6-2 nroot surdadd | النونية=nroot | قسمة=ration
9-t2-6-3 radeq
9-t2-7-1 afsimp afmul
9-t2-7-2 afadd
9-t2-7-3 afeq
9-t2-8-1 sd sdsum | أثر=coding | المجاميع=sdsum
9-t2-8-2 gmean | تنظيم=-
9-t2-8-3 hist | تمثيل=-
9-t2-8-4 venn2 mutex | المتنافية=mutex
9-t2-8-5 geoprob
10-t1-1-1 cubicf quartic | التربيعية=quartic
10-t1-1-2 simquad
10-t1-1-3 sim2q
10-t1-2-1 tanlen
10-t1-2-2 sector segment | المظلل=segment
10-t1-2-3 circtheo altseg | برهان=- | المماس=altseg
10-t1-2-4 circ
10-t1-3-1 quadr trigrest exact | الباقية=trigrest | الربع=quadr | رسم=quadr
10-t1-3-2 exact trigsym | لها النسبة=trigsym
10-t1-3-3 trigsym
10-t1-3-4 trigeq trigquad | تربيعية=trigquad
10-t1-4-1 bearing bear2 | رسم=-
10-t1-4-2 sinrule sinang
10-t1-4-3 cosrule cosang
10-t1-4-4 areasin areafind | من المساحة=areafind
10-t1-4-5 cuboid linepl elev | الارتفاع=elev
10-t2-5-1 like cubicf | العمليات=expand2 cubicx | أصفار=cubicf
10-t2-5-2 asym polydiv domain | قسمة=polydiv | مجال=domain | التقارب=asym
10-t2-5-3 compv compx | قيمة=compv | قاعدة=compx
10-t2-5-4 inv invq
10-t2-5-5 nth
10-t2-6-1 tangr
10-t2-6-2 diff gradat | السرعة=motion | المماس=tangent | مشتقة=diff | ميل=gradat
10-t2-6-3 turn nature optbox | تطبيقات=optbox revenue
10-t2-7-1 vecab veclen vecdir | مقدار المتجه=veclen | دلالة مقداره=vecdir | اتجاه المتجه=vecdir | الصورة الإحداثية=vecab
10-t2-7-2 vecadd | بدلالة متجهين=vecpath | المتوازية=vecpar
10-t2-7-3 dot dotperp dotang | الزاوية=dotang | التعامد=dotperp | الشغل=work | حساب=dot
10-t2-8-1 reguse rsay | وصف=rsay | المستقيم=reguse
10-t2-8-2 cumf interp | تقدير=interp
10-t2-8-3 gvar
10-t2-8-4 mutex addrule | اتحاد=addrule
10-t2-8-5 worep cond indep | الشجرة=worep tree | المشروط=cond | تمييز=indep
11-t1-1-1 pw abseq
11-t1-1-2 gtrans
11-t1-1-3 apterm apsum sigma | الحد العام=apterm ap2 | رمز المجموع=sigma | مجموع المتسلسلة=apsum
11-t1-2-1 limit cont | اتصال=cont | الثوابت=cont
11-t1-2-2 diffn gradpt tangent | معادلة=tangent normal | بميل=gradpt | مشتقة=diffn diff
11-t1-2-3 turn nature incr | نوع=nature | التزايد=incr
11-t1-2-4 second motion nature | السرعة=motion | اختبار=nature
11-t1-2-5 optbox revenue | الإيراد=revenue
11-t1-2-6 chain rates | معدل=rates | وسيط=param
11-t1-3-1 perm combp | الاحتمال=combp | مبدأ=outcomes
11-t1-3-2 dfind dE | التوقع=dE | خصائص=dfind | إنشاء=dfind
11-t2-4-1 radc arcrad angsp | التحويل=radc | السرعة=angsp | طول القوس=arcrad
11-t2-4-2 exact trigrest | المتبقية=trigrest | هندسية=sectri areasin
11-t2-4-3 trigenq
11-t2-5-1 integ intlin | ax+b=intlin
11-t2-5-2 initc intmot | الحركة=intmot
11-t2-5-3 defint defk | ثابت=defk
11-t2-5-4 areauc volx | حجم=volx
11-t2-6-1 expval
11-t2-6-2 growth comphalf compcont | الدوري=comphalf | المستمر=compcont | كتابة=growth
11-t2-6-3 logval
11-t2-6-4 loglaw
11-t2-6-5 expeq logeq chbase | الأسية=expeq expq | اللوغاريتمية=logeq | تغيير الأساس=chbase
12-t1-1-1 remain factorc cubicf polydiv | ثوابت=factorc | الباقي بنظرية=remain | قسمة=polydiv | تحليل=cubicf
12-t1-1-2 partial
12-t1-2-1 trigsimp compang | تبسيط=trigsimp | إثبات=- | المجموع=compang
12-t1-2-2 dblang trigsimp | إثبات=-
12-t1-2-3 trigeq trigquad
12-t1-3-1 diffsp difflog | الحركة=motion | المماس=tangent normal
12-t1-3-2 product quotient second | العليا=second | المماس=tangent normal
12-t1-3-3 chain param | الوسيطية=param | المماس=tangent normal
12-t1-3-4 implicit
12-t1-3-5 rates
12-t1-4-1 cxmod cxarg | المثلثية=cxarg | الرئيس=cxmod
12-t1-4-2 cxop cxsqrt cxroot cxpol | المركبة=cxroot | المثلثية=cxpol | التربيعيان=cxsqrt | جمع=cxop
12-t1-4-3 cxloc
12-t2-5-1 intsp defint | بمعلومية=initc | الحركة=intmot
12-t2-5-2 intsub
12-t2-5-3 intpf partial
12-t2-5-4 intpart
12-t2-5-5 areabt volx | حجم=volx | الإزاحة=intmot
12-t2-5-6 diffeq
12-t2-6-1 vec3 vecunit | المسافة=vec3 | العمليات=vecadd vecunit
12-t2-6-2 vecline linesrel | العلاقة=linesrel | توازي=linesrel
12-t2-6-3 dot dotang dotperp | الزاوية=dotang | حساب=dot | التعامد=dotperp
12-t2-7-1 binom geo binomE | الهندسي=geo | التوقع=binomE geo | ذي الحدين=binom
12-t2-7-2 norm emp norminv | التجريبية=emp | الوسط=normmu | قيمة=norminv zval
12B-t1-1-1 mxel mxeq mxord | تساوي=mxeq | رتبة=mxord
12B-t1-1-2 mxop
12B-t1-1-3 mxmul mxord | رتبة=mxord
12B-t1-1-4 det sim | كريمر=sim | المثلث=areaco | قيمة=det
12B-t1-2-1 algo
12B-t1-2-2 binlow binff
12B-t1-2-3 graph route | أقصر=route
12B-t1-2-4 gtype graph | مصفوفة=-
12B-t1-2-5 euler
12B-t1-3-1 region ineq2 | تمثيل=-
12B-t1-3-2 linprog
12B-t2-4-1 regr pmcc rsay | بيرسون=pmcc | الانتشار=rsay | الانحدار=regr reguse
12B-t2-4-2 season
12B-t2-4-3 movavg season | المتحركة=movavg | الموسمية=season
12B-t2-5-1 geo
12B-t2-5-2 binom binomE | توقع=binomE
12B-t2-5-3 emp
12B-t2-5-4 zp
12B-t2-5-5 norm zval | المعيارية=zval
12B-t2-6-1 stderr sampty sd | أنواع=sampty | المتحيزة=sampty | المعياري=stderr
12B-t2-6-2 sampm normapp normok | شروط=normok | تقريب=normapp | للعينة=sampm | مجهولة=normmu
12B-t2-6-3 ci cimarg cin ciinfo | خطأ=cimarg | حجم=cin | استنتاج=ciinfo | فترة الثقة للوسط=ci
12B-t2-6-4 hypz hypdec hyph | صياغة=hyph | اختبار=hypz hypdec`.split('\n').forEach((l) => { const [a, ...s] = l.split(' | '), [k, ...d] = L(a); J[k] = { d, s: s.map((x) => { const [w, m] = x.split('='); return [w, m === '-' ? null : L(m)]; }) }; });
/* two that share a name with another maker */
G.quartic = G.quart2; G.cubicf = G.cubic;
/** The makers for a question of JOMATH, or null */
export function lessonIds(lesson, skill) { const x = J[lesson]; if (!x) return null; const h = x.s.find(([w]) => String(skill || '').includes(w)); return h ? h[1] : x.d; }
export const lessons = () => Object.keys(J);
/** make() gives a new finished question every time, in the language of the site */
export function maker(ids, lang) { const g = (ids || []).filter((i) => G[i]); if (!g.length) return null; let n = Math.floor(Math.random() * g.length), old = ''; return () => { let x; for (let i = 0; i < 9; i++) { x = build(g[n % g.length], lang); if (x.text !== old) break; } n++; old = x.text; return x; }; }
/** our short markup -> TeX (JOMATH) */
export function toTex(s) {
  const T1 = []; s = s.replace(/\\text\{[^}]*\}/g, (x) => { T1.push(x); return `\u0001${T1.length - 1}\u0002`; });
  const fr = (x) => { for (let k = 0; k < 5; k++) x = x.replace(/col\{([^{}]*)\/\/([^{}]*)\}/g, '\\binom{$1}{$2}').replace(/\[((?:[^\[\]])*?)\/\/((?:[^\[\]])*?)\]/g, '\\frac{$1}{$2}'); return x; };
  return fr(s.replace(/(sum|int)\{([^{}]*)\/\/((?:[^{}]|\{[^{}]*\})*)\}/g, (m, a, b, c) => `\\${a}_{${b}}^{${c}}`)).replace(/⟦([^⟧]*)⟧/g, (m, a) => `\\begin{bmatrix}${a.replace(/, /g, '&').replace(/; /g, '\\\\')}\\end{bmatrix}`)
    .replace(/vec\{/g, '\\overrightarrow{').replace(/√\{/g, '\\sqrt{').replace(/(^|[^\\a-zA-Z])(sin|cos|tan|log|ln)(?![a-z])/g, '$1\\$2 ').replace(/(^|[^\\a-zA-Z])Arg/g, '$1\\operatorname{Arg}').replace(/%/g, '\\%').replace(/\u2009/g, '\\,').replace(/   +/g, '\\qquad ').replace(/, …/g, ',\\, \\ldots').replace(/…/g, '\\ldots ').replace(/⁅/g, '[').replace(/⁆/g, ']').replace(/⟨/g, '\\langle ').replace(/⟩/g, '\\rangle ').replace(/°/g, '^{\\circ}').replace(/′/g, "'").replace(/∫/g, '\\int ').replace(/Σ/g, '\\sum ')
    .replace(/−/g, '-').replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ').replace(/→/g, '\\to ').replace(/±/g, '\\pm ').replace(/≈/g, '\\approx ').replace(/∩/g, '\\cap ').replace(/∪/g, '\\cup ').replace(/π/g, '\\pi ').replace(/θ/g, '\\theta ').replace(/α/g, '\\alpha ').replace(/β/g, '\\beta ').replace(/μ/g, '\\mu ').replace(/σ/g, '\\sigma ').replace(/\u0001(\d+)\u0002/g, (x, i) => T1[+i]);
}
const UN = '(?:cm\\/s|km\\/h|m\\/s|rad\\/s|g\\/cm|N\\/m|cm|km|min|rad|JD|m|g|s|h|N|J)', sup = (e, k) => (e ? `^{${e}}` : k ? `^{${k === '²' ? 2 : 3}}` : '');
/** Arabic text for the page: every number stays with its unit in one left-to-right piece */
export const texText = (s) => String(s).replace(/ ?\(الفاصلة المنقوطة[^)]*\)/g, '').replace(new RegExp(`\\$([^$]+)\\$ (${UN})(?![a-zA-Z])(?:\\$\\^\\{(\\d)\\}\\$|([²³]))?(\\/s)?`, 'g'), (m, a, u, e, k, t) => `$${a}\\ \\text{${u}}${sup(e, k)}${t ? '\\text{/s}' : ''}$`).replace(new RegExp(`(${UN})\\$\\^\\{(\\d)\\}\\$`, 'g'), (m, u, e) => `$\\text{${u}}^{${e}}$`)
  .split(/(\$[^$]+\$)/).map((p) => (p.length > 2 && p[0] === '$' ? '$' + toTex(p.slice(1, -1)) + '$' : p)).join('').replace(/¤/g, '');
/** English text for the Hub: its own markup, money with a dollar sign */
export const hubText = (s) => String(s).replace(/\$/g, '').replace(/¤/g, '$');
export function check() { const no = new Set(); Object.entries(IDEA).forEach(([k, v]) => v.forEach((i) => G[i] || no.add(k + ':' + i))); Object.entries(J).forEach(([k, v]) => [v.d, ...v.s.map((x) => x[1] || [])].flat().forEach((i) => G[i] || no.add(k + ':' + i))); const used = new Set([...Object.values(IDEA).flat(), ...Object.values(J).flatMap((v) => [v.d, ...v.s.map((x) => x[1] || [])].flat())]); console.log('missing makers', [...no], 'never used', Object.keys(G).filter((i) => !used.has(i))); }
