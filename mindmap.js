/*
  Mind map with three looks: 1 "tree" (thick hand-drawn branches), 2 "notes" (sticky notes on squared paper), 3 "bubbles" (tap a circle to see its rules).
  Used by JOMATH (right to left) and by the A+ Maths Hub (left to right). The look is chosen from the content; the student can change it.
  mindMap(box, { rtl, title, small: [above, below], items: [{ n, t: html, len, r: [html], text }], fit(el), open(i), words }) -> { print(), stop() }
*/
const COL = ['#0a7580', '#b71f34', '#1a66bf', '#a35a00', '#6a34c9', '#12824b', '#b8430a', '#33415f', '#a3217a', '#4d6b00'];
const TINT = ['#c3efea', '#ffd3d7', '#cbe3ff', '#ffe7a3', '#e4d6ff', '#cdf2d8', '#ffd9bf', '#dbe1ee', '#ffd3ef', '#e3efb8'];
const CSS = `
.mx{position:relative;border-radius:22px;overflow:hidden;color:#1d2433;-webkit-print-color-adjust:exact;print-color-adjust:exact}.mx>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mx .mxn,.mx .mxc{position:absolute;box-sizing:border-box;margin:0}.mx .mxt{display:block;width:100%;min-height:44px;border:0;background:none;padding:0;color:inherit;text-decoration:none;text-align:inherit;font-family:inherit;cursor:pointer}
.mx .mxr>div{margin-top:8px;overflow-wrap:anywhere;line-height:1.55}.mx .mxr b{display:block;font-weight:600;font-size:.92em;opacity:.85}.mx .mxr .fx{display:block;direction:ltr;overflow:visible}
.mx .mxs{display:none;margin-top:10px;min-height:44px;padding:0 14px;border:2px dashed currentColor;border-radius:12px;background:#fff8;color:inherit;font:600 15px/1.2 inherit;font-family:inherit;cursor:pointer}.mx .hid .mxr{display:none}.mx .hid .mxs{display:inline-block}
.mx .mxc{display:grid;place-content:center;text-align:center}.mx .mxc small{font-size:14px;font-weight:500;font-family:var(--mxb,inherit);line-height:1.5}
.mx[data-s=tree]{background:#fffdf6}.mx[data-s=tree] .mxt{display:flex;align-items:flex-end;font:700 var(--mxh,25px)/1.28 var(--mxf,inherit);color:var(--c)}.mx[data-s=tree] .mxr{padding-top:9px;font-size:15px}.mx[data-s=tree] .mxc b{font:700 calc(var(--mxh,25px) + 4px)/1.3 var(--mxf,inherit)}.mx[data-s=tree] .L .mxr{padding-right:11px}.mx[data-s=tree] .R .mxr{padding-left:11px}.mx .fx:has(.mfrac .text){padding-top:7px}.mx[data-s=tree] .L,.mx[data-s=tree] .L .fx{text-align:left}.mx[data-s=tree] .R,.mx[data-s=tree] .R .fx{text-align:right}.mx[data-s=tree] .R .mxt{justify-content:flex-start;direction:rtl}.mx[data-s=tree] .L .mxt{justify-content:flex-start;direction:ltr}.mx[data-s=tree] .mxt>span{direction:var(--d)}.mx[data-s=tree] .mxr,.mx[data-s=tree] .mxs{direction:var(--d)}
.mx[data-s=notes]{background:#fbfcff linear-gradient(#d5e0f2 1px,transparent 1px) 0 0/20px 20px;background-image:linear-gradient(#d5e0f2 1px,transparent 1px),linear-gradient(90deg,#d5e0f2 1px,transparent 1px)}
.mx[data-s=notes] .mxn,.mx[data-s=notes] .mxc{padding:28px 12px 14px;background:var(--b);box-shadow:0 8px 12px -7px #0006;transform:rotate(var(--r))}.mx[data-s=notes] .mxn::before,.mx[data-s=notes] .mxc::before{content:"";position:absolute;top:8px;left:50%;width:15px;height:15px;margin-left:-8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff9,var(--c) 45%);box-shadow:0 3px 3px #0004}
.mx[data-s=notes] .mxt{font:700 17px/1.45 var(--mxb,inherit);text-align:center;color:#1d2433}.mx[data-s=notes] .mxr{font-size:14.5px;text-align:center}.mx[data-s=notes] .mxr .fx{text-align:center}.mx[data-s=notes] .mxs{width:100%}.mx[data-s=notes] .mxc{background:#fff;border:3px solid #1d2433}.mx[data-s=notes] .mxc b{font:700 21px/1.4 var(--mxb,inherit)}
.mx[data-s=bubbles]{background:#101a3a;color:#fff}.mx[data-s=bubbles] .mxn{border-radius:50%;background:var(--c);display:grid;place-content:center;text-align:center;padding:7px}.mx[data-s=bubbles] .mxt{position:absolute;inset:0;display:grid;place-content:center;padding:9px;border-radius:50%;text-align:center;font-weight:700;line-height:1.3;font-family:var(--mxb,inherit)}.mx[data-s=bubbles] .mxn .mxr,.mx[data-s=bubbles] .mxn .mxs{display:none!important}
.mx[data-s=bubbles] .on{box-shadow:0 0 0 4px #101a3a,0 0 0 8px #fff}.mx[data-s=bubbles] .mxc{border-radius:50%;background:#fff;color:#101a3a;padding:8px}.mx[data-s=bubbles] .mxc b{font-family:var(--mxb,inherit);font-weight:700;line-height:1.3}.mx[data-s=bubbles] .mxc small{display:none}.mx .mxt:focus-visible{outline:3px solid #1a66bf;outline-offset:2px}.mx .mxv{display:block;min-height:44px;margin-top:2px;padding:0 12px;border:1.5px solid currentColor;border-radius:10px;background:#fff9;color:inherit;font-size:14px;font-weight:700;line-height:1.2;font-family:inherit;cursor:pointer;direction:var(--d)}.mx .L .mxv{margin-right:auto}.mx .R .mxv{margin-left:auto}.mx[data-s=notes] .mxv{width:100%}
.mxp{position:absolute;box-sizing:border-box;background:#fff;color:#1d2433;border-radius:20px;padding:14px 18px 16px}.mxp h3{margin:0;font:700 20px/1.5 var(--mxb,inherit);color:var(--c)}.mxp .mxr{font-size:16px}[dir=rtl] .mxp .fx{text-align:right}.mxp .mxr>div{padding-top:8px;border-top:1.5px dashed #c5cad6}.mxp .mxo{margin-top:14px;min-height:48px;padding:0 20px;border:0;border-radius:12px;background:var(--c);color:#fff;font:700 16px/1 var(--mxb,inherit);cursor:pointer}
.mxsw{display:inline-flex;border:2px solid currentColor;border-radius:12px;overflow:hidden}.mxsw button{min-height:44px;padding:0 13px;border:0;background:transparent;color:inherit;font:600 15px/1 inherit;font-family:inherit;cursor:pointer}.mxsw button+button{border-inline-start:2px solid currentColor}.mxsw button[aria-pressed=true]{background:#1d2433;color:#fff}.mxsw button[hidden]{display:none}
`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const r1 = (v) => Math.round(v * 10) / 10;

/** The look that suits the content: long texts on notes; long formulas or many ideas in circles (the rules get the full width); one formula each on notes; the rest on the tree. */
export function lookOf(items) {
  const n = items.length, text = items.reduce((a, x) => a + x.text, 0) / n, wide = Math.max(...items.map((x) => x.wide || 0)), rules = items.reduce((a, x) => a + x.r.length, 0) / n;
  if (text > 45) return 'notes';
  if (n >= 3 && (wide > 34 || n >= 6)) return 'bubbles';
  return rules < 1.8 ? 'notes' : 'tree';
}

export function mindMap(box, o) {
  if (!document.getElementById('mxcss')) { const s = el('style', '', CSS); s.id = 'mxcss'; document.head.append(s); }
  let look = o.look || lookOf(o.items), quiz = false, seen = {}, on = 0, lastW = 0, tight = 0;
  const m = el('div', 'mx'); m.dir = o.rtl ? 'rtl' : 'ltr'; m.style.setProperty('--d', o.rtl ? 'rtl' : 'ltr'); box.append(m);
  const rules = (x) => `<div class="mxr">${x.r.map((h) => `<div>${h}</div>`).join('')}</div>`;

  /* two columns; on a narrow screen the nodes stand above and below the middle, on a wide one beside it */
  function columns(W, wide, notes) {
    const nodes = [...m.querySelectorAll('.mxn')], c = m.querySelector('.mxc'), pad = notes ? 14 : 12, chan = wide ? (notes ? 300 : 290) : notes ? 14 : 44, cw = (W - 2 * pad - chan) / 2, first = o.rtl ? 1 : 0; // the first column is on the side where reading starts
    const half = Math.ceil(nodes.length / 2), gap = notes ? 26 : 24; const side = [nodes.slice(0, half), nodes.slice(half)];
    c.style.width = (wide ? 230 : Math.min(notes ? 210 : 190, W * 0.56)) + 'px'; if (!notes) c.style.minHeight = '104px';
    side.forEach((l, k) => l.forEach((n) => { const right = (k === 0) === !!first; n.classList.toggle('R', right); n.classList.toggle('L', !right); n.style.width = cw + 'px'; n.style.left = (right ? W - pad - cw : pad) + 'px'; }));
    if (o.fit) o.fit(m);
    // a formula too long for a narrow column is not made tiny: a button opens it at full width in the circles
    tight = 0; m.querySelectorAll('.mxn .fx').forEach((f) => { if (!f.clientWidth) return; const z = parseFloat(getComputedStyle(f).fontSize) * Math.min(1, f.clientWidth / f.scrollWidth * 0.98); if (z < 11.5) { tight++; const b = el('button', 'mxv', o.words.see); b.type = 'button'; b.dataset.see = f.closest('.mxn').dataset.i; f.replaceWith(b); } else if (f.scrollWidth > f.clientWidth + 1) { f.style.fontSize = z + 'px'; for (let k = 0; k < 4 && f.scrollWidth > f.clientWidth + 1; k++) f.style.fontSize = parseFloat(f.style.fontSize) * 0.95 + 'px'; } });
    const H = (n) => n.offsetHeight, sum = (l) => l.reduce((a, n) => a + H(n) + gap, 0), ch = H(c), cx = W / 2; let hh, cy;
    const stack = (l, y) => l.forEach((n) => { n.style.top = y + 'px'; n._y = y; y += H(n) + gap; });
    if (wide) { const t = side.map(sum); hh = Math.max(...t, ch + 40) + 40; cy = hh / 2; side.forEach((l, k) => stack(l, (hh - t[k] + gap) / 2)); } else {
      const top = side.map((l) => l.slice(0, Math.ceil(l.length / 2))), low = side.map((l) => l.slice(Math.ceil(l.length / 2))), a = Math.max(...top.map(sum)), b = Math.max(...low.map(sum), 0);
      cy = 18 + a + ch / 2 + 4; top.forEach((l) => stack(l, 18 + (a - sum(l)))); low.forEach((l) => stack(l, cy + ch / 2 + 30)); hh = cy + ch / 2 + 30 + b;
    }
    c.style.left = cx - c.offsetWidth / 2 + 'px'; c.style.top = cy - ch / 2 + 'px'; m.style.height = hh + 'px';
    const order = nodes.map((n, i) => [n, i]).sort((p, q) => Math.abs(q[0]._y - cy) - Math.abs(p[0]._y - cy)); // the far branches are drawn first
    return { W, H: hh, svg: order.map(([n, i]) => {
      const right = n.classList.contains('R'), col = COL[i % COL.length];
      if (notes) { const x2 = parseFloat(n.style.left) + cw / 2, y2 = n._y + 15, y1 = cy + (y2 > cy ? 1 : -1) * (wide ? 0 : ch / 2 - 18); return `<path d="M${r1(cx)} ${r1(y1)}Q${r1((cx + x2) / 2 + (i % 2 ? 16 : -16))} ${r1((y1 + y2) / 2 + 20)} ${r1(x2)} ${r1(y2)}" fill="none" stroke="#c81e2b" stroke-width="2.6"/>`; }
      const T = n.querySelector('.mxt').offsetHeight + 5, y = n._y + T, s = right ? 1 : -1, x0 = cx + s * (wide ? 26 : 8), x1 = right ? W - pad - cw + (wide ? 30 : 12) : pad + cw - (wide ? 30 : 12), xe = right ? W - pad : pad, y0 = cy + (y > cy ? 20 : -20), p = [];
      for (let k = 0; k <= 40; k++) { const t = k / 40, u = 1 - t, x = u * u * x0 + 2 * u * t * x0 + t * t * x1, yy = u * u * y0 + 2 * u * t * y + t * t * y, dx = 2 * t * (x1 - x0), dy = 2 * u * (y - y0), L = Math.hypot(dx, dy) || 1, h = ((wide ? 26 : 19) * u ** 1.2 + 5) / 2; p.push([x - dy / L * h, yy + dx / L * h, x + dy / L * h, yy - dx / L * h].map(r1)); }
      return `<path fill="${col}" d="M${p.map((q) => q[0] + ' ' + q[1]).join('L')}L${p.reverse().map((q) => q[2] + ' ' + q[3]).join('L')}Z"/><path d="M${r1(x1)} ${r1(y)}Q${r1((x1 + xe) / 2)} ${r1(y + 4)} ${xe} ${r1(y - 1)}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    }).join('') + (notes ? '' : (() => { const a = c.offsetWidth / 2 + 6, b = ch / 2 + 6, q = (dx, dy) => `${r1(cx + dx * a)} ${r1(cy + dy * b)}`; return `<path d="M${q(-1, 0.08)}C${q(-1.06, -0.72)} ${q(-0.44, -1.04)} ${q(0.06, -1)}C${q(0.66, -1)} ${q(1.04, -0.62)} ${q(1, 0.1)}C${q(0.95, 0.78)} ${q(0.5, 1.05)} ${q(-0.08, 1)}C${q(-0.62, 0.98)} ${q(-0.93, 0.66)} ${q(-1, 0.08)}Z" fill="#ffd75e" stroke="#1d2433" stroke-width="3"/>`; })()) };
  }

  /* circles round the middle, at equal steps along an ellipse that grows with the number of ideas */
  function ring(W) {
    const nodes = [...m.querySelectorAll('.mxn')], c = m.querySelector('.mxc'), p = m.querySelector('.mxp'), n = nodes.length, wide = W >= 760, area = wide ? W * 0.6 : W, S = wide ? (n > 7 ? 122 : 140) : n > 7 ? 92 : n > 5 ? 100 : 108, Rc = wide ? 88 : 62;
    const rx = Math.min(area / 2 - S / 2 - 10, wide ? 250 : 999); let ry = Math.max(rx, Rc + S / 2 + 14), pts;
    for (let k = 0; k < 90; k++) {
      const P = []; let L = 0; for (let i = 0; i <= 720; i++) { const t = i / 720 * 2 * Math.PI, x = rx * Math.sin(t), y = -ry * Math.cos(t); if (i) L += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); P.push([x, y, L]); }
      pts = nodes.map((_, i) => P.find((q) => q[2] >= L * i / n - 1e-9)); const near = Math.min(...pts.flatMap((a, i) => pts.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))), mid = Math.min(...pts.map((a) => Math.hypot(a[0], a[1])));
      if (near >= S + 8 && mid >= Rc + S / 2 + 2) break; ry += 6;
    }
    const cx = o.rtl && wide ? W - area / 2 : area / 2, cy = ry + S / 2 + 22, put = (e, x, y, s) => { e.style.cssText += `;left:${r1(x - s / 2)}px;top:${r1(y - s / 2)}px;width:${s}px;height:${s}px`; };
    put(c, cx, cy, 2 * Rc); nodes.forEach((e, i) => put(e, cx + (o.rtl ? 1 : 1) * pts[i][0], cy + pts[i][1], S));
    let ok = true; const shrink = (t, room, from, to) => { let f = from; t.style.fontSize = f + 'px'; while (f > to && (t.scrollWidth > room || t.scrollHeight > room)) t.style.fontSize = (f -= 0.5) + 'px'; if (t.scrollWidth > room + 1 || t.scrollHeight > room + 1) ok = false; };
    nodes.forEach((e) => { const t = e.querySelector('.mxt span'); t.style.maxWidth = S * 0.82 + 'px'; shrink(t, S * 0.82, wide ? 18 : 17, 13.5); }); const b = c.querySelector('b'); b.style.maxWidth = 2 * Rc * 0.82 + 'px'; shrink(b, 2 * Rc * 0.82, wide ? 25 : 21, 13);
    const h0 = cy + ry + S / 2 + 24; p.style.width = (wide ? W - area - 24 : W - 28) + 'px'; p.style.left = (wide ? (o.rtl ? 24 : area) : 14) + 'px'; if (o.fit) o.fit(p); let H;
    if (wide) { H = Math.max(h0, p.offsetHeight + 40); p.style.top = (H - p.offsetHeight) / 2 + 'px'; } else { p.style.top = h0 + 'px'; H = h0 + p.offsetHeight + 14; }
    m.style.height = H + 'px'; m._ok = ok;
    return { W, H, svg: pts.map((q, i) => `<path d="M${r1(cx)} ${r1(cy)}L${r1(cx + q[0])} ${r1(cy + q[1])}" stroke="${COL[i % COL.length]}" stroke-width="9"/>`).join('') };
  }

  const panel = () => { const x = o.items[on], h = quiz && !seen[on]; return `<h3>${x.t}</h3><div class="${h ? 'hid' : ''}">${rules(x)}<button type="button" class="mxs" data-show="${on}">${o.words.show}</button></div><button type="button" class="mxo" data-open="${on}">${o.words.open}</button>`; };
  function draw(width, paper) {
    const s = paper && look === 'bubbles' ? 'notes' : look, W = width || box.clientWidth; if (!W) return; lastW = W; m.dataset.s = s; m.style.height = 'auto'; m.style.width = W + 'px';
    m.innerHTML = '<svg aria-hidden="true"></svg>' + o.items.map((x, i) => `<div data-i="${i}" class="mxn${(quiz && !seen[i]) && !paper ? ' hid' : ''}${s === 'bubbles' && i === on ? ' on' : ''}" style="--c:${COL[i % COL.length]};--b:${TINT[i % TINT.length]};--r:${[1.6, -1.8, -1.2, 2, 1, -1.5][i % 6]}deg"><button type="button" class="mxt" ${s === 'bubbles' ? `data-pick="${i}" aria-pressed="${i === on}"` : `data-open="${i}"`}><span>${x.t}</span></button>${rules(x)}<button type="button" class="mxs" data-show="${i}">${o.words.show}</button></div>`).join('') + `<div class="mxc" style="--c:#c81e2b;--r:-1.6deg"><small>${o.small[0]}</small><b>${o.title}</b><small>${o.small[1]}</small></div>` + (s === 'bubbles' ? `<div class="mxp" role="status" style="--c:${COL[on % COL.length]}">${panel()}</div>` : '');
    if (o.maths) o.maths(m);
    const d = s === 'bubbles' ? ring(W) : columns(W, W >= 760, s === 'notes'), g = m.querySelector('svg'); g.setAttribute('viewBox', `0 0 ${W} ${d.H}`); g.innerHTML = d.svg;
  }
  m.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.open !== undefined) o.open(+d.open); else if (d.show !== undefined) { seen[d.show] = 1; draw(); } else if (d.see !== undefined) { own = false; look = 'bubbles'; on = +d.see; draw(); if (o.changed) o.changed(); m.scrollIntoView({ block: 'end', behavior: 'smooth' }); } else if (d.pick !== undefined) { on = +d.pick; draw(); m.querySelector(`[data-pick="${on}"]`).focus({ preventScroll: true }); const p = m.querySelector('.mxp').getBoundingClientRect(); if (p.top > innerHeight - 150) m.querySelector('.mxp').scrollIntoView({ block: 'end', behavior: 'smooth' }); }
  });
  const fits = {}; const real = look; look = 'bubbles'; draw(); fits.bubbles = m._ok; look = real === 'bubbles' && !fits.bubbles ? 'notes' : real;
  let own = !o.look; let born = false; const auto = () => { draw(); if (own && tight > 2 && fits.bubbles && look !== 'bubbles') { look = 'bubbles'; draw(); if (born && o.changed) o.changed(); } }; auto(); born = true; // names too long for a circle: that look is not offered
  const ro = new ResizeObserver(() => { if (box.clientWidth && box.clientWidth !== lastW && !box.dataset.paper) draw(); }); ro.observe(box);
  const late = () => { if (m.isConnected && !box.dataset.paper) auto(); }; // widths change when the maths fonts arrive
  if (document.fonts) { document.fonts.ready.then(late); document.fonts.addEventListener('loadingdone', late); }
  return {
    get look() { return look; }, bubbles: fits.bubbles, setLook(s) { own = false; look = s; draw(); }, setQuiz(v) { quiz = v; seen = {}; draw(); }, stop() { ro.disconnect(); if (document.fonts) document.fonts.removeEventListener('loadingdone', late); }, redraw: draw,
    /** One landscape page */
    print(go) {
      box.dataset.paper = '1'; draw(1040, true); const z = Math.min(1, 665 / m.offsetHeight); m.style.zoom = z.toFixed(3); m.style.marginInline = 'auto';
      const back = () => { removeEventListener('afterprint', back); delete box.dataset.paper; m.style.zoom = ''; m.style.marginInline = ''; draw(); }; addEventListener('afterprint', back); go();
    },
  };
}
