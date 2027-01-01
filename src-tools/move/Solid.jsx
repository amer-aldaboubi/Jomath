/* يرسم أشكال solids.js بمكتبة three.js. السحب يمينًا ويسارًا يلفّ المجسم، والسحب إلى أعلى أو أسفل على الهاتف يحرّك الصفحة كالعادة. */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WebGLRenderer, Scene, PerspectiveCamera, Group, BufferGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial, MeshBasicMaterial, CylinderGeometry, AmbientLight, DirectionalLight, DoubleSide, Vector3 } from 'three';
import { T } from './T';

const VIEWS = [[-0.55, 0.42], [0, 0], [-Math.PI / 2, 0], [0, Math.PI / 2 - 0.001]], NAMES = ['مجسم', 'أمامي', 'جانبي', 'علوي'];
const is = (v, a) => v[0] === a[0] && v[1] === a[1];
const V = (a) => new Vector3(...a);

function geo(pos, idx) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const clear = (o) => o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });

/** Fills the group and returns the middle and the size of everything, so that it always fits. */
function build(group, items) {
  const pts = [];
  for (const o of items) { if (o.face) pts.push(...o.face); if (o.edge) pts.push(...o.edge); if (o.skin) for (let i = 0; i <= 12; i++) for (const v of [0, 1]) pts.push(o.skin(i / 12, v)); }
  const lo = [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k])));
  const mid = lo.map((a, k) => (a + hi[k]) / 2), R = Math.max(...pts.map((p) => Math.hypot(...p.map((a, k) => a - mid[k]))));
  const skin = (g, o) => { const m = new Mesh(g, new MeshLambertMaterial({ color: o.color, transparent: true, opacity: o.op, side: DoubleSide, depthWrite: false })); group.add(m); };
  const rod = (a, b, color, w) => { const p = V(a), q = V(b), d = q.clone().sub(p), l = d.length(); if (l < 1e-6) return; const m = new Mesh(new CylinderGeometry(R * 0.0085 * w, R * 0.0085 * w, l, 8), new MeshBasicMaterial({ color })); m.position.copy(p.add(q).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); group.add(m); };
  for (const o of items) {
    if (o.face) skin(geo(o.face.flat(), o.face.slice(2).flatMap((_, i) => [0, i + 1, i + 2])), o);
    else if (o.edge) rod(o.edge[0], o.edge[1], o.color, o.w || 1);
    else if (o.square) { const [c, a, b] = o.square.map(V), s = R * 0.07, u = a.sub(c).normalize().multiplyScalar(s), v = b.sub(c).normalize().multiplyScalar(s), p = c.clone().add(u), q = p.clone().add(v), r = c.clone().add(v); rod(p.toArray(), q.toArray(), o.color, 0.8); rod(q.toArray(), r.toArray(), o.color, 0.8); }
    else if (o.skin) { const nu = o.nu || 32, nv = o.nv || 10, pos = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...o.skin(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } skin(geo(pos, idx), o); }
  }
  return { mid, R };
}

export default function Solid({ items, names = NAMES }) {
  const box = useRef(null), canvas = useRef(null), s = useRef({}), [ang, setAng] = useState(VIEWS[0]), [bad, setBad] = useState(false), labels = items.filter((o) => o.at);
  const draw = () => {
    const c = s.current; if (!c.r || !c.fit) return;
    const w = box.current.clientWidth, h = box.current.clientHeight; c.r.setSize(w, h, false);
    const { mid, R } = c.fit, [yaw, tilt] = c.ang, k = 1 / Math.min(1, w / h), fov = VIEWS.slice(1).some((v) => is(v, c.ang)) ? 2 : 30, D = (R * 1.02 * k) / Math.sin((fov * Math.PI) / 360), m = V(mid); // المساقط بلا منظور، لذلك تكاد زاوية الرؤية تكون صفرًا
    c.cam.fov = fov;
    c.cam.aspect = w / h; c.cam.near = Math.max(0.01, D - 4 * R); c.cam.far = D + 4 * R; c.cam.updateProjectionMatrix();
    c.cam.position.set(m.x + D * Math.sin(-yaw) * Math.cos(tilt), m.y + D * Math.sin(tilt), m.z + D * Math.cos(yaw) * Math.cos(tilt)); c.cam.lookAt(m); c.cam.updateMatrixWorld();
    c.sun.position.copy(c.cam.position).add(new Vector3(R, 2 * R, 0));
    c.r.render(c.scene, c.cam);
    [...box.current.querySelectorAll('.slab')].forEach((el, i) => { const p = V(c.labels[i].at).project(c.cam), x = Math.min(w - el.offsetWidth / 2 - 2, Math.max(el.offsetWidth / 2 + 2, ((p.x + 1) / 2) * w)), y = Math.min(h - 14, Math.max(14, ((1 - p.y) / 2) * h)); el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; });
  };
  useEffect(() => {
    const c = s.current;
    try { c.r = new WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }); } catch (e) { setBad(true); return undefined; }
    c.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); c.scene = new Scene(); c.cam = new PerspectiveCamera(30, 1, 0.1, 100); c.sun = new DirectionalLight('#fff', 1.6); c.scene.add(new AmbientLight('#fff', 2), c.sun);
    c.group = new Group(); c.scene.add(c.group); c.fit = build(c.group, items); c.labels = labels; c.ang = ang; draw();
    const ro = new ResizeObserver(draw); ro.observe(box.current);
    return () => { ro.disconnect(); clear(c.group); c.r.dispose(); c.r.forceContextLoss(); c.r = null; };
  }, []);
  useLayoutEffect(() => { const c = s.current; c.labels = labels; c.ang = ang; if (!c.r) return; clear(c.group); c.group.clear(); c.fit = build(c.group, items); draw(); }, [items]);
  useLayoutEffect(() => { s.current.ang = ang; draw(); }, [ang]);
  const down = (e) => { const c = s.current; c.at = [e.clientX, e.clientY, ...ang]; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* not needed */ } };
  const moveIt = (e) => { const a = s.current.at; if (!a) return; setAng([a[2] + (e.clientX - a[0]) * 0.011, e.pointerType === 'touch' ? a[3] : Math.max(-0.2, Math.min(1.57, a[3] + (e.clientY - a[1]) * 0.011))]); };
  const up = () => { s.current.at = null; };
  const key = (e) => { const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (d) { e.preventDefault(); setAng(([y, t]) => [y + d[0], Math.max(-0.2, Math.min(1.57, t + d[1]))]); } };
  if (bad) return <p className="sbad">هذا المتصفح لا يعرض المجسمات. الأعداد والخطوات في الأسفل تعمل كالعادة.</p>;
  return (
    <>
      <div ref={box} className="sbox" tabIndex={0} role="img" aria-label="مجسم تستطيع لفّه. استعمل الأسهم أو اسحبه." onPointerDown={down} onPointerMove={moveIt} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
        <canvas ref={canvas} />
        {labels.map((l, i) => <span key={i} className="slab" style={{ color: l.color }}><T t={l.s} /></span>)}
      </div>
      <div className="sviews" role="group" aria-label="زاوية النظر">{VIEWS.map((v, i) => <button key={i} type="button" aria-pressed={is(v, ang)} onClick={() => setAng(v)}>{names[i]}</button>)}</div>
    </>
  );
}
