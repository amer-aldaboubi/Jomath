/* An answer box with a keyboard of maths signs (MathLive, MIT licence, in lib/mathlive). What the student writes is put in the ordinary box as
   text that the answer checker reads: \frac{1}{2} → (1)/(2), \sqrt{3} → sqrt(3). */
import { MathfieldElement } from './lib/mathlive/mathlive.min.mjs';
const K = (latex, label, more) => ({ latex, ...(label ? { label } : {}), ...more });
MathfieldElement.fontsDirectory = new URL('lib/mathlive/fonts', document.baseURI).href; MathfieldElement.soundsDirectory = null; MathfieldElement.keypressSound = null; MathfieldElement.plonkSound = null;
window.mathVirtualKeyboard.layouts = [{ label: 'maths', labelClass: 'MLK__tex-math', rows: [
  [K('7'), K('8'), K('9'), K('\\div'), K('\\frac{#@}{#?}', '<span style="font-size:.9em"><sup>a</sup>⁄<sub>b</sub></span>'), K('\\sqrt{#0}', '√'), K('#@^{2}', 'x²'), K('#@^{#?}', 'xⁿ')],
  [K('4'), K('5'), K('6'), K('\\times'), K('x'), K('y'), K('n'), K('\\pi')],
  [K('1'), K('2'), K('3'), K('-'), K('('), K(')'), K('<'), K('>')],
  [K('0'), K('.'), K('='), K('+'), K('\\sin'), K('\\cos'), K('\\le'), K('\\ge')],
  ['[left]', '[right]', K(',\\ ', '،', { width: 1.5 }), K('\\left|#0\\right|', '|x|'), { label: '[backspace]', width: 1.5 }, { label: 'تم', command: 'hideVirtualKeyboard', width: 2 }]] }];
export function plain(tex) {
  let s = String(tex || '').replace(/\\left\|/g, '\\abs{').replace(/\\right\|/g, '}').replace(/\\left|\\right|\\displaystyle|\\[,;:!]/g, '').replace(/\\placeholder\{[^{}]*\}/g, '').replace(/\\mathrm\{([^{}]*)\}/g, '$1').replace(/\\text\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\(sin|cos|tan|log|ln)(?![a-zA-Z])/g, ' $1').replace(/\\(?:exponentialE)/g, 'e').replace(/\\(?:imaginaryI)/g, 'i').replace(/\\pi(?![a-zA-Z])/g, ' pi ').replace(/\\theta(?![a-zA-Z])/g, ' theta ').replace(/\\(?:degree|circ)(?![a-zA-Z])/g, '').replace(/\\infty(?![a-zA-Z])/g, ' Infinity ');
  s = s.replace(/\\leq?(?![a-zA-Z])/g, '<=').replace(/\\geq?(?![a-zA-Z])/g, '>=').replace(/\\neq?(?![a-zA-Z])/g, '!=').replace(/\\lt(?![a-zA-Z])/g, '<').replace(/\\gt(?![a-zA-Z])/g, '>').replace(/\\times|\\cdot/g, '*').replace(/\\div/g, '/').replace(/\\ /g, ' ');
  const g = '(\\{[^{}]*\\}|[\\w])', un = (t) => (t[0] === '{' ? t.slice(1, -1) : t);
  for (let i = 0; i < 20; i++) {
    const b = s;
    s = s.replace(/(^|[{(,+\-*/=<> |])\{([^{}]*)\}/g, '$1$2');
    s = s.replace(new RegExp('\\\\sqrt\\[([^\\]]*)\\]\\s*' + g, 'g'), (m, n, a) => 'nthRoot(' + un(a) + ',' + n + ')').replace(new RegExp('\\\\sqrt\\s*' + g, 'g'), (m, a) => 'sqrt(' + un(a) + ')').replace(new RegExp('\\\\abs\\s*' + g, 'g'), (m, a) => 'abs(' + un(a) + ')')
      .replace(new RegExp('(\\d?)\\\\[dt]?frac\\s*' + g + '\\s*' + g, 'g'), (m, w, a, c) => w + (w ? '*' : '') + '(' + un(a) + ')/(' + un(c) + ')').replace(/\^\{([^{}]*)\}/g, (m, a) => '^(' + a + ')');
    if (s === b) break;
  }
  return s.replace(/[{}\\]/g, '').replace(/\s+/g, ' ').replace(/ ?([-+*/=<>^(),]) ?/g, '$1').trim();
}
export function attach(inp, pv, enter, toTex) {
  const mf = new MathfieldElement(); inp.after(mf); inp.hidden = true; pv.hidden = true; inp.mf = mf;
  mf.mathVirtualKeyboardPolicy = 'manual'; mf.menuItems = []; mf.smartFence = true; mf.className = inp.className.replace('ain', ''); mf.setAttribute('aria-label', inp.getAttribute('aria-label'));
  if (inp.value.trim()) mf.setValue(toTex(inp.value) || inp.value, { silenceNotifications: true });
  mf.addEventListener('input', () => { inp.value = plain(mf.getValue('latex-expanded')); inp.classList.remove('okb', 'nob', 'ptb'); mf.className = inp.className.replace('ain', ''); inp.oninput(); });
  mf.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enter(); } });
  mf.addEventListener('focusin', () => { window.mathVirtualKeyboard.show(); setTimeout(() => { const h = window.mathVirtualKeyboard.boundingRect.height || 300, d = mf.getBoundingClientRect().bottom + 70 - (innerHeight - h); if (d > 0) { document.body.style.paddingBottom = h + 'px'; scrollBy({ top: d, behavior: 'smooth' }); } }, 260); }); mf.addEventListener('focusout', () => { window.mathVirtualKeyboard.hide(); document.body.style.paddingBottom = ''; });
}
