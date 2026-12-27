/*
  Keeps a full-page writing pad on the screen, with its buttons in reach.
  - A phone can zoom the whole page (two fingers, or a double tap). The buttons then leave the screen, and one finger writes, so the student is stuck.
    Zoom is switched off while the pad is open. If the page is zoomed anyway, the pad follows the part of the page that is on the screen.
  - The phone's own Back (button or edge swipe) closes the pad and stays on the question.
*/
export function fitPad(el, onBack) {
  const meta = document.querySelector('meta[name=viewport]'), was = meta && meta.content, vv = window.visualViewport, st = el.style;
  if (meta) meta.content = was.replace(/,\s*(maximum-scale|user-scalable)=[^,]*/g, '') + ',maximum-scale=1,user-scalable=no';
  const fit = () => {
    const z = vv ? vv.scale : 1;
    if (z < 1.01) { ['left', 'top', 'right', 'bottom', 'width', 'height', 'transform', 'transformOrigin'].forEach((k) => { st[k] = ''; }); return; }
    st.right = st.bottom = 'auto'; st.left = st.top = '0'; st.width = vv.width * z + 'px'; st.height = vv.height * z + 'px'; st.transformOrigin = '0 0';
    st.transform = `translate(${vv.offsetLeft}px,${vv.offsetTop}px) scale(${1 / z})`;
  };
  const no = (e) => { if (e.type !== 'touchmove' || e.touches.length > 1) e.preventDefault(); }, zoom = ['gesturestart', 'gesturechange', 'touchmove'];
  zoom.forEach((n) => el.addEventListener(n, no, { passive: false }));
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  fit();
  let mine = false;
  const pop = (e) => { e.stopImmediatePropagation(); mine = false; onBack(); };
  try { history.pushState({ ...(history.state || {}), pad: 1 }, ''); mine = true; } catch { /* ignore */ }
  window.addEventListener('popstate', pop, true);
  return () => {
    if (meta) meta.content = was;
    zoom.forEach((n) => el.removeEventListener(n, no));
    if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }
    window.removeEventListener('popstate', pop, true);
    if (mine && history.state && history.state.pad) { // closed with the button: take our step out of the history, unseen by the site
      const once = (e) => { e.stopImmediatePropagation(); window.removeEventListener('popstate', once, true); };
      window.addEventListener('popstate', once, true); history.back();
    }
  };
}
