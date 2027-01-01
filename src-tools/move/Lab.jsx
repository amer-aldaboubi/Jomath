/* رسمة يحرّكها الطالب ثم أسئلة قصيرة عليها. محتوى كل رسمة في labs.js و solids.js. */
import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Mafs, Coordinates, Plot, Line, Point, Polygon, Circle, MovablePoint, Text } from 'mafs';
import 'mafs/core.css';
import { T } from './T';
import { SOLIDS } from './solids';
import { LABS, fr, settle, first, solved } from './labs';
import './move.css';

const Solid = lazy(() => import('./Solid')); // three.js, only for the 3D ideas
const ALL = { ...LABS, ...SOLIDS };

const BLUE = '#1D56B0', OKC = '#1C6B46', INK = '#16235A', COL = ['#B3261E', '#1C6B46', '#6A2C91'];

function Step({ k, v, list, set, what, i, unit, sym = k }) {
  const at = list.indexOf(v), word = typeof v === 'string', name = what.replace(/[$\\]/g, '');
  if (unit) return (
    <label className={'wslide s' + i}>
      <span><b>{sym}</b> <T t={`$${v}${unit}$`} /></span>
      <input type="range" dir="ltr" min="0" max={list.length - 1} step="1" value={at} aria-label={name} onChange={(e) => set(list[+e.target.value])} />
      <small>{what}</small>
    </label>
  );
  if (word && list[0].length > 1) return (
    <div className="wpick" role="group" aria-label={name}><small><T t={what} /></small><div>{list.map((x) => <button key={x} type="button" aria-pressed={x === v} onClick={() => set(x)}>{x}</button>)}</div></div>
  );
  return (
    <div className={'wstep s' + i} role="group" aria-label={name}>
      <div dir="ltr">
        <button type="button" aria-label={`أنقص: ${name}`} disabled={at <= 0} onClick={() => set(list[at - 1])}>−</button>
        <output><T t={word ? `$z\\ ${v}$` : `$${sym ? sym + '=' : ''}${fr(v)}$`} /></output>
        <button type="button" aria-label={`زد: ${name}`} disabled={at >= list.length - 1} onClick={() => set(list[at + 1])}>+</button>
      </div>
      <small><T t={what} /></small>
    </div>
  );
}

function Curve({ f, dom, cut, ...r }) {
  if (cut === undefined) return <Plot.OfX y={f} domain={dom} {...r} />;
  return <><Plot.OfX y={f} domain={[dom[0], cut - 0.05]} {...r} /><Plot.OfX y={f} domain={[cut + 0.05, dom[1]]} {...r} /></>;
}

function More({ o, view: [x0, x1, y0, y1] }) {
  const style = o.dash ? 'dashed' : 'solid';
  if (o.seg) return <Line.Segment point1={o.seg[0]} point2={o.seg[1]} color={o.color} weight={3} style={style} />;
  if (o.up !== undefined) return <Line.Segment point1={[o.up, y0]} point2={[o.up, y1]} color={o.color} weight={3} style={style} />;
  if (o.ray) { const [m, x, y] = o.ray, d = o.len || 3 * (x1 - x0); return <Line.Segment point1={[x - d, y - m * d]} point2={[x + d, y + m * d]} color={o.color} weight={3} style={style} />; }
  if (o.circ) return <Circle center={o.circ[0]} radius={o.circ[1]} color={o.color} fillOpacity={0} weight={2.5} strokeStyle={style} />;
  if (o.poly) return <Polygon points={o.poly} color={o.color} fillOpacity={0.25} weight={0} />;
  if (o.pt) return <Point x={o.pt[0]} y={o.pt[1]} color={o.color} />;
  return <Text x={o.at[0]} y={o.at[1]} size={19} color={o.color}>{o.s}</Text>;
}

export default function Lab({ name }) {
  const list = name.split(' '), [at, setAt] = useState(0);
  if (list.length < 2) return <One name={name} />;
  return <One key={at} name={list[at]} tabs={<div className="wtabs" role="group" aria-label="اختر الرسمة">{list.map((n, i) => <button key={n} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{ALL[n].tab}</button>)}</div>} />;
}

function One({ name, tabs }) {
  const lab = ALL[name], [g, setG] = useState(-1), [p, setP] = useState(() => first(lab)); // g: -1 explore, 0.. the question
  const goal = lab.goals[g], ok = goal && solved(lab, goal, p), n = lab.goals.length, match = lab.goals.every((x) => !x.ok);
  const items = useMemo(() => (lab.solid ? lab.solid(p) : null), [lab, p]);
  const [x0, x1, y0, y1] = lab.view || [0, 1, 0, 1], dom = (q) => (typeof lab.dom === 'function' ? lab.dom(q) : lab.dom || [x0, x1]), cut = (q) => (lab.cut ? lab.cut(q) : undefined);
  const start = (i) => { setG(i); setP(first(lab, lab.goals[i])); };
  const given = lab.given && lab.given(goal), fill = lab.fill && lab.fill(p);
  return (
    <section className="wlab" aria-label="رسمة تحرّكها">
      <header><b>{lab.solid ? 'لُفّه بنفسك' : 'حرّكه بنفسك'}</b><span><T t={lab.head} /></span></header>
      {tabs}
      <p>{!goal ? lab.tip || (lab.solid ? 'لُفّ المجسم بسحبه إلى اليمين أو اليسار، وغيّره بالأزرار.' : lab.dots.length ? 'اسحب النقطة أو استعمل الأزرار، وراقب ما يتغيّر.' : 'استعمل الأزرار، وراقب ما يتغيّر.') : match ? `منحنى ${g + 1} من ${n}. ضع منحناك فوق المنحنى المتقطع.` : <><b>{g + 1} من {n}. </b><T t={goal.q} /></>}</p>
      <div className="wplot" dir="ltr">
        {items ? <Suspense fallback={<p className="what">لحظة، نجهّز المجسم…</p>}><Solid items={items} names={lab.views} /></Suspense> : (
        <Mafs height={330} viewBox={{ x: [x0, x1], y: [y0, y1], padding: 0 }} preserveAspectRatio={lab.square ? 'contain' : false} pan={false} zoom={false}>
            {lab.grid !== 0 && <Coordinates.Cartesian xAxis={{ lines: lab.gx || 1, labels: false }} yAxis={{ lines: lab.gy || 1, labels: false }} />}
            {fill && <Polygon points={[[fill[1], 0], ...Array.from({ length: 41 }, (_, i) => { const x = fill[1] + (fill[2] - fill[1]) * i / 40; return [x, fill[0](x)]; }), [fill[2], 0]]} color={BLUE} fillOpacity={0.22} weight={0} />}
            {lab.ghost && <Curve f={lab.ghost} dom={lab.gdom || dom(first(lab))} color="#9AA6BF" weight={2} />}
            {goal && !goal.ok && <Curve f={lab.f(goal)} dom={dom(goal)} cut={cut(goal)} color={INK} weight={3} style="dashed" />}
            {given && <Curve f={given.f} dom={given.dom || [x0 - 4, x1 + 4]} color={given.solid ? BLUE : INK} weight={given.solid ? 4 : 3} style={given.solid ? 'solid' : 'dashed'} />}
            {!lab.noline && <Curve f={lab.f(p)} dom={lab.square ? [x0 - 9, x1 + 9] : dom(p)} cut={cut(p)} color={ok ? OKC : lab.fc || BLUE} weight={4} />}
            {lab.more && lab.more(p, goal).filter(Boolean).map((o, i) => <More key={i} o={o} view={lab.view} />)}
            {lab.xt.filter(([v]) => v - x0 > (x1 - x0) * 0.03 && x1 - v > (x1 - x0) * 0.03).map(([v, s]) => <Text key={'x' + v} x={v} y={y0 + (y1 - y0) * 0.045} size={15}>{s}</Text>)}
            {lab.yt.map(([v, s]) => <Text key={'y' + v} x={x0 + (x1 - x0) * 0.035} y={v} size={15}>{s}</Text>)}
            {lab.dots.map(([at, set], i) => <MovablePoint key={i} point={at(p)} color={lab.dotc || COL[i]} constrain={([x, y]) => at(settle(lab, p, set(x, y, p)))} onMove={([x, y]) => setP(settle(lab, p, set(x, y, p)))} />)}
          </Mafs>
        )}
      </div>
      <div className="wsteps">{lab.v.map(([k, list, , what, unit, sym], i) => <Step unit={unit} key={k} k={k} sym={sym} i={i} v={p[k]} list={list} what={what} set={(v) => setP(settle(lab, p, { [k]: v }))} />)}</div>
      <div className="wsay" aria-live="polite">
        {ok && <p className="good">✓ صحيح. {match && <T t={lab.eq(p)} />}</p>}
        {(!goal || (ok && !match)) && <p className="eq"><T t={lab.eq(p)} /></p>}
        {(!goal || ok) && <ol>{lab.say(p, goal).filter(Boolean).map((s, i) => <li key={i}><T t={s} /></li>)}</ol>}
        {goal && !ok && <p><T t={goal.hint || lab.hint || 'غيّر القيم بالأزرار وراقب الرسمة.'} /></p>}
      </div>
      {!goal && <button type="button" className="big" onClick={() => start(0)}>{match ? <T t={`الآن جد ${lab.find} لكل منحنى`} /> : n === 2 ? 'الآن أجب عن سؤالين' : `الآن أجب عن ${n} أسئلة`}</button>}
      {ok && g < n - 1 && <button type="button" className="big" onClick={() => start(g + 1)}>{match ? 'المنحنى التالي' : 'السؤال التالي'}</button>}
      {ok && g === n - 1 && <p className="good">أحسنت، أنهيت الأسئلة كلها.</p>}
      {goal && <button type="button" className="again" onClick={() => start(-1)}>ارجع إلى التحريك الحر</button>}
    </section>
  );
}
