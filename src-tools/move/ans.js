/* خانة جواب في «أنت تحل»: يكتب الطالب جوابه ثم يتحقق. wire(الصفحة، أمثلة الطالب) */
import { spec, compare } from './same.js';
const KEYS = [['x²', '^2'], ['xⁿ', '^'], ['√', '√()'], ['π', 'π'], ['/', '/'], ['( )', '()']];
const SAY = { same: '✓ صحيح. جوابك يساوي جواب الكتاب. انظر الآن: هل كتبته بالصورة المطلوبة؟', near: '✓ صحيح. هذه هي القيمة التقريبية للجواب.', no: 'ليس بعد. راجع خطواتك: هل نسيت إشارة أو خطوة؟', unread: 'لم أفهم ما كتبته. اكتب مثل: 3/4 أو x^2 أو √5 أو 2π', c: 'اقتربت كثيرًا. في التكامل غير المحدود نضيف ثابت التكامل C.' };
export function wire(root, list) {
  [...root.querySelectorAll('.bnd.by .ex[data-ex]')].forEach((ex, i) => {
    const b = list[i], sp = b && !b.opts && spec(b.q, b.a); if (!sp) return;
    const d = document.createElement('div'); d.className = 'exin';
    d.innerHTML = `<div class="nnk">${KEYS.map(([k], n) => `<button type="button" data-k="${n}">${k}</button>`).join('')}</div><div class="nna"><input type="text" dir="ltr" class="ain" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="جوابك" placeholder="جوابك"><button type="button" class="btn pri">تحقّق</button></div><p class="exno" role="status" hidden></p>`;
    ex.querySelector('.eq').after(d); const inp = d.querySelector('input'), out = d.querySelector('.exno');
    const go = () => { const r = compare(sp, inp.value), ok = r === 'same' || r === 'near'; out.hidden = false; out.textContent = inp.value.trim() ? SAY[r] : 'اكتب جوابك أولًا.'; out.className = 'exno ' + (ok ? 'ok' : inp.value.trim() && r === 'no' ? 'no' : ''); if (ok) { const a = ex.querySelector('.exa'); a.hidden = false; window.JM.fitM(ex); } };
    d.querySelector('.btn').onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; inp.oninput = () => { out.hidden = true; };
    d.querySelectorAll('[data-k]').forEach((k) => { k.onpointerdown = (e) => e.preventDefault(); k.onclick = () => { const t = KEYS[k.dataset.k][1], a = inp.selectionStart ?? inp.value.length, z = inp.selectionEnd ?? a, c = a + t.length - (t.endsWith('()') ? 1 : 0); inp.value = inp.value.slice(0, a) + t + inp.value.slice(z); inp.focus(); inp.setSelectionRange(c, c); out.hidden = true; }; });
  });
}
