/* The question on a full page, to write on with a pen (iPad, tablet), a mouse or a finger. The line is drawn with perfect-freehand (MIT licence).
   All places are in page units: the page is 1000 units wide, so the writing fits any screen. When a pen is used, fingers and the palm only move the page.
   The writing stays on this device (IndexedDB "jomath-pen"). */
import { getStroke } from 'perfect-freehand';
import { fitPad } from './fitpad.js';
const W = 1000, SPACE = 900, MORE = 700, STEP = 44, NS = 'http://www.w3.org/2000/svg', N = (v) => Math.round(v * 10) / 10;
const INKS = [['#1D3FA0', 'أزرق'], ['#111827', 'أسود'], ['#1C7C46', 'أخضر'], ['#C81E2B', 'أحمر']], SIZES = [4, 8];
let db = null;
const open = () => (db = db || new Promise((ok, no) => { const r = indexedDB.open('jomath-pen', 1); r.onupgradeneeded = () => r.result.createObjectStore('ink'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const run = (mode, fn) => open().then((d) => new Promise((ok, no) => { const q = fn(d.transaction('ink', mode).objectStore('ink')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
function path(k) {
  const o = getStroke(k.p, { size: k.w * 1.6, thinning: 0.5, smoothing: 0.5, streamline: 0.35, simulatePressure: !k.r, last: true }); if (!o.length) return '';
  let d = `M${N(o[0][0])} ${N(o[0][1])}Q`; for (let i = 0; i < o.length; i++) { const [a, b] = o[i], [c, e] = o[(i + 1) % o.length]; d += `${N(a)} ${N(b)} ${N((a + c) / 2)} ${N((b + e) / 2)} `; } return d + 'Z';
}
function touches(k, x, y, r) {
  const p = k.p; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1] || p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0; if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= r + k.w) return true; } return false;
}
const ic = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CSS = `
.pp,.pp *{touch-action:pan-x pan-y}
.pp{position:fixed;inset:0;z-index:950;background:#DFE5EF;display:flex;flex-direction:column;color:#16235A;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:inherit}
.pp header{background:#fff;border-bottom:1px solid #C9D3E8;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 6px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}
.ppl{display:flex;align-items:center;gap:12px;min-width:0;flex:1 1 220px}.ppl b{font-size:15px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ppdone{flex:none;min-height:44px;padding:0 20px;border:0;border-radius:10px;background:var(--c);color:#fff;font:700 16px inherit;font-family:inherit;cursor:pointer}
.ppt{display:flex;gap:4px;align-items:center;overflow-x:auto;max-width:100%;scrollbar-width:none}
.ppb,.ppc{flex:none;min-width:44px;height:44px;border:1.5px solid transparent;border-radius:10px;background:transparent;color:#16235A;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:600;font-size:14.5px;font-family:inherit;padding:0 9px;white-space:nowrap;cursor:pointer}
.ppb:disabled{opacity:.35}.ppb[aria-pressed=true]{background:#E3EAF8;border-color:#7F93BF}.ppc i{width:24px;height:24px;border-radius:50%}.ppc[aria-pressed=true]{border-color:#16235A}.ppw{width:22px;border-radius:9px;background:#16235A}
.ppn{margin:0;background:#FEF3C7;padding:8px 14px;font-size:14.5px}
.ppm{flex:1;min-height:0;display:grid;align-items:stretch;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}.ppm.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.pps{overflow:auto;padding:12px;-webkit-overflow-scrolling:touch}.pppage{max-width:1050px;margin:0 auto;position:relative}.ppq{position:absolute;top:0;left:0;box-sizing:border-box;padding:12px 14px;transform-origin:0 0;pointer-events:none;color:#111a33;font-size:17px;line-height:1.75;color-scheme:light}.ppq img,.ppq table{max-width:100%}.ppq .mopts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.ppq .mopt{display:block;border:1px solid #C9D3E8;border-radius:6px;padding:4px 8px;background:#fff;color:#111a33;text-align:start}.pp .pppage>svg,.pp .pppage>svg *{touch-action:none}.pppage>svg{display:block;width:100%;height:auto;border-radius:4px;box-shadow:0 1px 4px rgba(15,30,61,.25)}
.ppmore{display:block;margin:12px auto 24px;min-height:46px;padding:0 22px;border:2px dashed #7F93BF;border-radius:10px;background:#fff;color:#16235A;font-weight:600;font-size:15.5px;font-family:inherit;cursor:pointer}
.ppms{overflow:auto;background:#fff;color:#111a33;border-inline-start:2px solid #7F93BF;padding:12px}
@media(max-width:760px) and (orientation:portrait){.ppm.two{grid-template-columns:minmax(0,1fr);grid-template-rows:3fr 2fr}.ppms{border-inline-start:0;border-top:2px solid #7F93BF}}`;

window.JMPEN = {
  /** o: { id, img (or html: an element with the question as text), title, colour, sol: () => element for the model answer (or nothing), done: (strokes) => {} } */
  async open(o) {
    if (document.querySelector('.pp')) return;
    if (!document.getElementById('ppcss')) { const s = document.createElement('style'); s.id = 'ppcss'; s.textContent = CSS; document.head.appendChild(s); }
    const pic = o.html ? null : await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = o.img; });
    const ink = (await run('readonly', (s) => s.get(o.id)).catch(() => null)) || { s: [], x: 0, g: 0 };
    let undo = [], redo = [], tool = 'pen', c = 0, w = 0, finger = true, act = null, sure = false; const touch = new Map(), QW = 440; let qh = pic ? (pic.naturalHeight / pic.naturalWidth) * W : 200;
    const el = document.createElement('div'); el.className = 'pp'; el.style.setProperty('--c', o.colour || '#16265a'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'اكتب حلك: ' + o.title);
    const b = (id, text, icon, label) => `<button type="button" class="ppb" data-b="${id}"${label ? ` aria-label="${label}" title="${label}"` : ''}>${icon || ''}${text ? `<span>${text}</span>` : ''}</button>`;
    el.innerHTML = `<header><div class="ppl"><button type="button" class="ppdone">رجوع</button><b></b></div><div class="ppt" role="toolbar" aria-label="أدوات القلم">${INKS.map(([v, n], i) => `<button type="button" class="ppc" data-c="${i}" aria-label="قلم ${n}"><i style="background:${v}"></i></button>`).join('')}${b('w', '', '<i class="ppw"></i>', 'سماكة القلم')}${b('rub', 'ممحاة', ic('M4 15.5 13 6.5a2 2 0 0 1 2.8 0l3.7 3.7a2 2 0 0 1 0 2.8L13 19.5H8zM9.5 10l6 6M8 19.5h12'))}${b('undo', '', ic('m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3'), 'تراجع')}${b('redo', '', ic('M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3'), 'إعادة')}${b('clear', 'امسح الكل')}${b('finger', '')}${b('grid', 'مربعات')}${b('save', 'احفظ صورة')}${o.sol ? b('sol', 'الحل') : ''}</div></header><p class="ppn" hidden></p><div class="ppm"><div class="pps"><div class="pppage"></div></div></div>`;
    el.querySelector('.ppl b').textContent = o.title; const q = (s) => el.querySelector(s), page = q('.pppage'), scroll = q('.pps');
    const svg = document.createElementNS(NS, 'svg'), G = document.createElementNS(NS, 'g'), live = document.createElementNS(NS, 'path'), back = document.createElementNS(NS, 'g'); svg.append(back, G, live); page.append(svg);
    const more = document.createElement('button'); more.type = 'button'; more.className = 'ppmore'; more.textContent = 'مساحة أكبر'; page.append(more);
    const low = () => ink.s.reduce((m, k) => k.p.reduce((n, p) => Math.max(n, p[1]), m), 0);
    const H = () => Math.max(low() + 80 - ink.x, qh + SPACE, page.clientWidth ? ((scroll.clientHeight - 100) / page.clientWidth) * W : 0) + ink.x; // on a phone the paper fills the screen
    const paper = () => { const h = H(); svg.setAttribute('viewBox', `0 0 ${W} ${h}`); back.innerHTML = `<defs><pattern id="ppr" width="${STEP}" height="${STEP}" patternUnits="userSpaceOnUse" y="${qh}"><path d="${ink.g ? `M0 ${STEP}H${STEP}M${STEP} 0V${STEP}` : `M0 ${STEP}H${STEP}`}" stroke="#C5D2EA" stroke-width="1.5" fill="none"/></pattern></defs><rect width="${W}" height="${h}" fill="#fff"/>${pic ? `<image href="${o.img}" width="${W}" height="${qh}"/>` : ''}<rect y="${qh}" width="${W}" height="${h - qh}" fill="url(#ppr)"/><path d="M0 ${qh}H${W}" stroke="#7F93BF" stroke-width="2"/>`; };
    const strokes = () => { G.replaceChildren(...ink.s.map((k) => { if (!k.e) { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', path(k)); e.setAttribute('fill', INKS[k.c][0]); Object.defineProperty(k, 'e', { value: e, enumerable: false }); } return k.e; })); };
    const bar = () => { el.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(tool === 'pen' && +x.dataset.c === c))); const P = { rub: tool === 'rub', finger, grid: !!ink.g }; Object.keys(P).forEach((k) => q(`[data-b=${k}]`).setAttribute('aria-pressed', String(P[k]))); q('.ppw').style.height = (w ? 8 : 3) + 'px'; q('[data-b=undo]').disabled = !undo.length; q('[data-b=redo]').disabled = !redo.length; q('[data-b=clear]').disabled = !ink.s.length; q('[data-b=clear] span').textContent = sure ? 'اضغط مرة ثانية' : 'امسح الكل'; q('[data-b=finger]').innerHTML = `<span>${finger ? 'الإصبع يكتب' : 'الإصبع يحرّك'}</span>`; svg.style.cursor = tool === 'rub' ? 'cell' : 'crosshair'; };
    const save = () => { const v = { s: ink.s.map(({ c: a, w: d, r, p }) => ({ c: a, w: d, r, p })), x: ink.x, g: ink.g }; run('readwrite', (s) => (v.s.length ? s.put(v, o.id) : s.delete(o.id))).catch(() => { const n = q('.ppn'); n.hidden = false; n.textContent = 'لم نستطع حفظ كتابتك على هذا الجهاز. احفظها صورة قبل أن تخرج.'; }); };
    const change = (s) => { undo = [...undo.slice(-60), ink.s]; redo = []; ink.s = s; strokes(); bar(); save(); };
    const at = (e) => { const r = svg.getBoundingClientRect(), z = W / r.width; return [N((e.clientX - r.left) * z), N((e.clientY - r.top) * z), e.pressure ? Math.round(e.pressure * 100) / 100 : 0.5]; };
    const rub = (e) => { const [x, y] = at(e), left = act.s.filter((k) => !touches(k, x, y, 12)); if (left.length < act.s.length) { act.s = left; ink.s = left; strokes(); } };
    svg.addEventListener('pointerdown', (e) => {
      const t = e.pointerType; if (t === 'pen' && finger) { finger = false; bar(); }
      if (t === 'touch') { touch.set(e.pointerId, e.clientY); if (!finger || touch.size > 1) { if (act && act.type === 'touch') { act = null; live.setAttribute('d', ''); } return; } }
      if (act || (t === 'mouse' && e.button)) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      const r = tool === 'rub' || (t === 'pen' && (e.buttons & 32)); act = { id: e.pointerId, type: t, r, was: ink.s, s: ink.s, k: { c, w: SIZES[w], r: t === 'pen' ? 1 : 0, p: [at(e)] } };
      if (r) rub(e); else { live.setAttribute('fill', INKS[c][0]); live.setAttribute('d', path(act.k)); }
    });
    svg.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && touch.has(e.pointerId) && (!finger || touch.size > 1)) { const y = touch.get(e.pointerId); touch.set(e.pointerId, e.clientY); scroll.scrollTop -= (e.clientY - y) / touch.size; return; }
      if (!act || act.id !== e.pointerId) return; if (act.r) { rub(e); return; }
      const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach((x) => act.k.p.push(at(x))); live.setAttribute('d', path(act.k));
    });
    const up = (e) => { touch.delete(e.pointerId); const a = act; if (!a || a.id !== e.pointerId) return; act = null; live.setAttribute('d', ''); if (a.r) { if (a.s.length < a.was.length) { ink.s = a.was; change(a.s); } } else if (e.type !== 'pointercancel') change([...ink.s, a.k]); };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('contextmenu', (e) => e.preventDefault());
    ['touchstart', 'touchmove', 'gesturestart'].forEach((n) => svg.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
    const picture = async () => {
      const z = 1.6, low = ink.s.reduce((m, k) => k.p.reduce((n, p) => Math.max(n, p[1]), m), 0), h = Math.min(H(), Math.max(qh + 60, low + 60)), cv = document.createElement('canvas'); cv.width = W * z; cv.height = Math.round(h * z);
      const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.scale(z, z); if (pic) x.drawImage(pic, 0, 0, W, qh); else { x.fillStyle = '#16235A'; x.font = '700 30px Arial'; x.textAlign = 'right'; x.direction = 'rtl'; x.fillText('الأسئلة الوزارية · ' + o.title, W - 30, 50); } x.fillStyle = 'rgba(27,42,74,.1)'; x.font = '700 38px Arial'; x.textAlign = 'center';
      for (let y = 160; y < h; y += 420) { x.save(); x.translate(W / 2, y); x.rotate(-0.49); x.fillText('JOMATH · amer-aldaboubi.github.io/Jomath', 0, 0); x.restore(); }
      ink.s.forEach((k) => { x.fillStyle = INKS[k.c][0]; x.fill(new Path2D(path(k))); });
      const bl = await new Promise((ok) => cv.toBlob(ok, 'image/png')), name = 'JOMATH_' + String(o.file || 'solution').replace(/[^A-Za-z0-9]+/g, '_') + '.png', f = new File([bl], name, { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 0) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const over = document.body.style.overflow, key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    let off = null, gone = false;
    const close = () => { if (gone) return; gone = true; if (wide) wide.disconnect(); if (off) off(); document.body.style.overflow = over; document.removeEventListener('keydown', key, true); window.removeEventListener('hashchange', close); el.remove(); if (o.done) o.done(ink.s.length); };
    el.addEventListener('click', async (e) => {
      const t = e.target.closest('button'); if (!t) return; if (t.dataset.c) { tool = 'pen'; c = +t.dataset.c; bar(); return; }
      if (t === more) { ink.x += MORE; paper(); save(); return; } if (t.className === 'ppdone') { close(); return; }
      switch (t.dataset.b) {
        case 'w': w = 1 - w; break; case 'rub': tool = tool === 'rub' ? 'pen' : 'rub'; break; case 'finger': finger = !finger; break;
        case 'undo': if (undo.length) { redo.push(ink.s); ink.s = undo.pop(); strokes(); save(); } break; case 'redo': if (redo.length) { undo.push(ink.s); ink.s = redo.pop(); strokes(); save(); } break;
        case 'clear': if (sure) { sure = false; change([]); } else { sure = true; setTimeout(() => { sure = false; if (el.isConnected) bar(); }, 3000); } break;
        case 'grid': ink.g = ink.g ? 0 : 1; paper(); save(); break; case 'save': picture(); break;
        case 'sol': { const m = q('.ppm'), on = m.classList.toggle('two'); t.setAttribute('aria-pressed', String(on)); let s = q('.ppms'); if (!on) { if (s) s.remove(); break; } s = document.createElement('div'); s.className = 'ppms'; m.append(s); const x = await o.sol(); if (x) s.append(x); break; }
        default:
      }
      bar();
    });
    document.body.append(el); let wide = null;
    if (o.html) { // laid out at one width on every device, then scaled to the page: the writing keeps its place on a phone and on an iPad
      const t = document.createElement('div'); t.className = 'ppq'; t.dir = 'rtl'; t.style.width = QW + 'px'; t.append(o.html); page.prepend(t);
      await Promise.race([Promise.all([...t.querySelectorAll('img')].map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); }).concat(document.fonts ? document.fonts.ready : 0)), new Promise((r) => setTimeout(r, 4000))]);
      qh = (t.offsetHeight / QW) * W; const fit = () => { t.style.transform = `scale(${page.clientWidth / QW})`; }; fit(); if (window.ResizeObserver) { wide = new ResizeObserver(fit); wide.observe(page); }
    }
    document.body.style.overflow = 'hidden'; document.addEventListener('keydown', key, true); window.addEventListener('hashchange', close); paper(); strokes(); bar(); off = fitPad(el, close);
    if (navigator.maxTouchPoints > 1 && !localStorage.getItem('jm_pen2')) { const n = q('.ppn'); n.hidden = false; n.textContent = 'إصبع واحد يكتب، وإصبعان يحرّكان الصفحة. كتابتك محفوظة عندما ترجع.'; try { localStorage.setItem('jm_pen2', '1'); } catch (e) { /* ignore */ } setTimeout(() => { n.hidden = true; }, 7000); }
  },
};
