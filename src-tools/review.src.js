/* Book questions that come back. A question marked wrong or partly right returns the next day, then after about 3 days, then about 8.
   When the next gap would be 3 weeks or more, it is learned. The gaps come from ts-fsrs (MIT licence).
   A card: { d: day it returns (ms), s, f: memory numbers, n: times seen, l: times wrong, t: last time }. { t, x: 1 } = learned. */
import { fsrs, createEmptyCard, State } from 'ts-fsrs';
const F = fsrs({ request_retention: 0.9, maximum_interval: 60, enable_fuzz: false, enable_short_term: false }), LEARNED = 21, DAY = 864e5;
const midnight = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
window.JMRV = {
  fresh: (now = Date.now()) => ({ d: midnight(now), s: 0, f: 0, n: 0, l: 1, t: now - DAY }),
  /** v: 1 right, 0.5 partly, 0 wrong. Changes the map. Gives the card, null when learned, undefined when nothing changes. */
  mark(map, key, v, now = Date.now()) {
    const old = map[key] && !map[key].x ? map[key] : null;
    if (!old && v === 1) return undefined;
    if (old && v === 1 && midnight(old.d) > midnight(now)) return undefined;
    let c = createEmptyCard(new Date(old ? old.t : now));
    if (old) c = old.n ? { ...c, stability: old.s, difficulty: old.f, reps: old.n, lapses: old.l, state: State.Review, last_review: new Date(old.t), due: new Date(old.d), scheduled_days: Math.max(1, Math.round((old.d - midnight(old.t)) / DAY)) } : F.next(c, new Date(old.t), 1).card;
    const x = F.next(c, new Date(now), v === 1 ? 3 : v ? 2 : 1).card, gap = Math.max(1, Math.round(x.scheduled_days));
    if (v === 1 && gap >= LEARNED) { map[key] = { t: now, x: 1 }; return null; }
    return (map[key] = { d: midnight(midnight(now) + gap * DAY + DAY / 2), s: +x.stability.toFixed(3), f: +x.difficulty.toFixed(3), n: x.reps, l: x.lapses, t: now });
  },
  waiting(map, has, now = Date.now()) {
    const end = midnight(now) + DAY / 2, k = Object.keys(map).filter((q) => !map[q].x && has(q)), due = k.filter((q) => map[q].d <= end).sort((a, b) => map[a].d - map[b].d), later = k.filter((q) => map[q].d > end), d = later.length ? Math.min(...later.map((q) => map[q].d)) : 0;
    return { due, next: d ? { d, n: later.filter((q) => map[q].d === d).length } : null };
  },
  day: (t) => new Date(t).toLocaleDateString('ar-JO-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }),
};
