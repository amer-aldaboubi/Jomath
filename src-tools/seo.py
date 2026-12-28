"""Writes the open pages that search engines can read (grade-7.html ... grade-12-business.html) and sitemap.xml.
Only names of units and lessons and numbers are shown; the lessons themselves stay behind the sign-in.
Run from the root of the repository: python3 src-tools/seo.py"""
import json, html, datetime, re
B = 'https://amer-aldaboubi.github.io/Jomath/'; D = json.load(open('data.json')); e = html.escape
FILE = {'12B': 'grade-12-business', **{g: 'grade-' + g for g in '7 8 9 10 11 12'.split()}}
SHORT = {'7': 'الصف السابع', '8': 'الصف الثامن', '9': 'الصف التاسع', '10': 'الصف العاشر', '11': 'الحادي عشر الأكاديمي', '12': 'التوجيهي الأكاديمي', '12B': 'التوجيهي، رياضيات الأعمال'}
COL = {'7': '#0a7580', '8': '#ad4504', '9': '#6a34c9', '10': '#12824b', '11': '#1a66bf', '12': '#b71f34', '12B': '#8a5e00'}
TERM = {'t1': 'الفصل الدراسي الأول', 't2': 'الفصل الدراسي الثاني'}
bare = lambda s: re.sub(r'[\u064b-\u0652\u0670]', '', s).strip()
CSS = """*{box-sizing:border-box}body{margin:0;background:#f4f6fb;color:#111a33;font:400 17px/1.8 'Readex Pro','Segoe UI',Tahoma,sans-serif}a{color:inherit}.w{max-width:880px;margin:0 auto;padding:0 18px}
.bar{background:#0e1a3c;color:#fff}.bar .w{display:flex;align-items:center;justify-content:space-between;min-height:62px}.bar a{color:#fff;text-decoration:none;font-weight:700;font-size:22px;direction:ltr}.bar b{color:#e8a317}
.bar .in,.go{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:12px;font-size:16px;font-weight:700;text-decoration:none}.bar .in{background:#fff;color:#0e1a3c;min-height:44px;direction:rtl}
.top{background:var(--c);color:#fff;padding:34px 0 38px}h1{margin:0 0 10px;font-size:clamp(26px,6vw,40px);line-height:1.4}.top p{margin:0 0 20px;max-width:62ch}.go{background:#fff;color:var(--c)}
h2{font-size:25px;margin:38px 0 14px}.u{background:#fff;border:1px solid #dfe4f0;border-radius:16px;padding:18px 20px;margin:0 0 14px}h3{margin:0 0 6px;font-size:20px;color:var(--c)}.u ol{margin:0;padding-inline-start:26px}.u small{color:#55617f;font-size:15px}
.gs{display:flex;flex-wrap:wrap;gap:10px;padding:0;list-style:none}.gs a{display:inline-flex;align-items:center;min-height:46px;padding:0 16px;border:2px solid #0e1a3c;border-radius:12px;background:#fff;text-decoration:none;font-weight:600}
footer{margin-top:44px;padding:24px 0 36px;border-top:1px solid #dfe4f0;color:#55617f;font-size:15px}a:focus-visible{outline:3px solid #e8a317;outline-offset:3px}"""
GF = 'https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap'
pages = []
for g in D['grades']:
    i = g['id']; us = [(t['t'], u) for t in g['terms'] for u in t['units']]; ls = sum(len(u['l']) for _, u in us); qs = sum(len(l['q']) for _, u in us for l in u['l']); url = B + FILE[i] + '.html'; pages.append(url)
    names = '، '.join(bare(u['t']) for _, u in us[:3]); title = f"رياضيات {SHORT[i]} | المنهاج الأردني | JOMATH"; desc = f"رياضيات {SHORT[i]} للمنهاج الأردني: {names} وغيرها. {ls} درسًا مع شرح مبسط، و{qs} سؤالًا مصنفًا حسب المستوى، وأوراق عمل واختبارات."
    body = ''
    for t in g['terms']:
        body += f"<h2>{TERM[t['t']]}</h2>" + ''.join(f"<section class=\"u\"><h3>الوحدة {u['u']}: {e(bare(u['t']))}</h3><ol>" + ''.join(f"<li>{e(bare(l['t']))} <small>({len(l['q'])} سؤالًا)</small></li>" for l in u['l']) + '</ol></section>' for u in t['units'])
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Course', 'name': f'رياضيات {SHORT[i]}', 'description': desc, 'inLanguage': 'ar', 'url': url, 'isAccessibleForFree': True, 'provider': {'@type': 'Organization', 'name': 'JOMATH', 'url': B}, 'author': {'@type': 'Person', 'name': 'د. عامر الدبوبي'}}, ensure_ascii=False)
    others = ''.join(f'<li><a href="{FILE[x["id"]]}.html">{SHORT[x["id"]]}</a></li>' for x in D['grades'] if x['id'] != i)
    open(FILE[i] + '.html', 'w').write(f"""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{url}"><link rel="icon" href="icon-192.png"><meta name="theme-color" content="#0e1a3c">
<meta property="og:type" content="website"><meta property="og:site_name" content="JOMATH"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{B}app-card.jpg">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="{GF}" media="print" onload="this.media='all'"><script type="application/ld+json">{ld}</script><style>{CSS}</style></head>
<body style="--c:{COL[i]}"><header class="bar"><div class="w"><a href="./"><b>JO</b>MATH</a><a class="in" href="./#g-{i}">ادخل الموقع</a></div></header>
<main><div class="top"><div class="w"><h1>رياضيات {e(SHORT[i])}</h1><p>كل وحدات ودروس المنهاج الأردني في مكان واحد: {ls} درسًا مع شرح مبسط وأمثلة محلولة خطوة بخطوة، و{qs} سؤالًا مصنفًا حسب المستوى، وخريطة ذهنية لكل وحدة، وأوراق عمل واختبارات. الدخول مجاني بحساب Google.</p><a class="go" href="./#g-{i}">ابدأ دروس {e(SHORT[i])}</a></div></div>
<div class="w">{body}<h2>صفوف أخرى</h2><ul class="gs">{others}</ul></div></main>
<footer><div class="w">© 2026 د. عامر الدبوبي · JOMATH، منصة مراجعة الرياضيات للمنهاج الأردني. <a href="install.html">ثبّت التطبيق على موبايلك</a></div></footer></body></html>
""")
today = datetime.date.today().isoformat()
urls = [B] + pages + [B + 'learn/', B + 'play/', B + 'install.html', B + 'privacy.html']
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n' for u in urls) + '</urlset>\n')
print(len(pages), 'pages', len(urls), 'addresses')
