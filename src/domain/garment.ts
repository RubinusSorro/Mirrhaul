// Maps each garment's marked points to the body, then bends a grid to match.
import type { Item, Landmark } from './types';
import { pointsFor } from './pointSpecs';

type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, n: number): V => [a[0] * n, a[1] * n];
const len = (a: V) => Math.hypot(a[0], a[1]);
const unit = (a: V) => mul(a, 1 / (len(a) || 1));
const mid = (a: V, b: V) => mul(add(a, b), 0.5);

// Tuning
const TOP_WIDTH = 1.12, LIFT = 0.08, WAIST_WIDTH = 1.7, WAIST_LIFT = 0.18;

const keysFor = (i: Item) => pointsFor(i.type, i.sleeve).map(([key]) => key);

export function sourcePoints(item: Item, w: number, h: number): V[] | null {
  const keys = keysFor(item);
  if (!keys.every(k => item.anchors[k])) return null;
  const p: V[] = keys.map(k => [item.anchors[k].x * w, item.anchors[k].y * h]);
  // In a front-facing photo the wearer's left is on the image's right. Fix pairs tapped the other way round.
  for (let i = 0; i < p.length; i += 2) if (p[i][0] < p[i + 1][0]) [p[i], p[i + 1]] = [p[i + 1], p[i]];
  return p;
}

export function bodyPoints(pose: Landmark[], item: Item, src: V[]): V[] | null {
  const get = (i: number): V | undefined => (pose[i]?.score ?? 0) > 0.3 ? [pose[i].x, pose[i].y] : undefined;
  const hl = get(11), hr = get(12);

  if (item.type !== 'top') {
    const ends = item.type === 'pants' ? [get(15), get(16)] : [get(13), get(14)];
    if (!hl || !hr || !ends[0] || !ends[1]) return null;
    const hips = mid(hl, hr), across = unit(sub(hl, hr));
    const half = len(sub(hl, hr)) * WAIST_WIDTH / 2;
    const up = mul(sub(hips, mid(ends[0], ends[1])), WAIST_LIFT * (item.type === 'pants' ? 0.6 : 1));
    const waist = add(hips, up);
    const hem = (hip: V, end: V) => item.type === 'pants' ? end : add(hip, mul(sub(end, hip), 0.92));
    return [add(waist, mul(across, half)), sub(waist, mul(across, half)), hem(hl, ends[0]), hem(hr, ends[1])];
  }

  const l = get(5), r = get(6);
  if (!l || !r) return null;
  const across = unit(sub(l, r)); // towards the wearer's left
  const chest = mid(l, r);
  const torso = hl && hr ? sub(mid(hl, hr), chest) : undefined;
  const down: V = torso ? unit(torso) : [-across[1], across[0]];
  // The torso length stands in when the shoulders look narrow, such as on a slight turn.
  const width = Math.max(len(sub(l, r)), torso ? len(torso) * 0.6 : 0) * TOP_WIDTH;
  const scale = width / len(sub(src[0], src[1]));
  const top = sub(chest, mul(down, width * LIFT));
  const ls = add(top, mul(across, width / 2)), rs = sub(top, mul(across, width / 2));
  const own = len(sub(mid(src[keysFor(item).length - 2], src[keysFor(item).length - 1]), mid(src[0], src[1]))) * scale;
  const drop = torso ? Math.min(len(torso) * 1.2, Math.max(len(torso) * 0.95, own)) : Math.min(own, width * 1.4);
  const hem = add(top, mul(down, drop)), half = len(sub(src[keysFor(item).length - 2], src[keysFor(item).length - 1])) * scale / 2;
  const hems = [add(hem, mul(across, half)), sub(hem, mul(across, half))];
  const hang = (side: number) => unit(add(mul(across, side), down));
  const reach = (from: V, a: number, b: number, side: number) => add(from, mul(hang(side), len(sub(src[a], src[b])) * scale));

  if (item.sleeve === 'long') {
    // Upper and lower sleeve follow the arm segments, so length adjusts to the arm.
    const le = get(7) ?? reach(ls, 0, 2, 1), re = get(8) ?? reach(rs, 1, 3, -1);
    const lw = get(9) ?? reach(le, 2, 4, 1), rw = get(10) ?? reach(re, 3, 5, -1);
    return [ls, rs, le, re, lw, rw, ...hems];
  }
  const sleeve = (from: V, joint: V, elbow: V | undefined, s: number, c: number, side: number) =>
    add(from, mul(elbow ? unit(sub(elbow, joint)) : hang(side), len(sub(src[c], src[s])) * scale));
  return [ls, rs, sleeve(ls, l, get(7), 0, 2, 1), sleeve(rs, r, get(8), 1, 3, -1), ...hems];
}

// Each part of a garment is a tapered bone: from, to, half-width at each end (as drawn).
type Bone = { a: V; b: V; r0: number; r1: number };

function bones(p: V[], type: Item['type']): Bone[] {
  if (type !== 'top') {
    const [lw, rw, lh, rh] = p, centre = mid(lw, rw), r = len(sub(lw, rw)) / 4;
    return [{ a: mid(lw, centre), b: lh, r0: r, r1: r * 0.8 }, { a: mid(rw, centre), b: rh, r0: r, r1: r * 0.8 }];
  }
  const [ls, rs] = p, [lh, rh] = p.slice(-2), w = len(sub(ls, rs));
  const torso = { a: mid(ls, rs), b: mid(lh, rh), r0: w / 2, r1: len(sub(lh, rh)) / 2 };
  const arm = (a: V, b: V): Bone => ({ a, b, r0: w * 0.16, r1: w * 0.11 });
  return p.length === 8
    ? [torso, arm(ls, p[2]), arm(p[2], p[4]), arm(rs, p[3]), arm(p[3], p[5])]
    : [torso, arm(ls, p[2]), arm(rs, p[3])];
}

// A long sleeve is cut from the body along the line from shoulder to hem corner, so each piece moves alone.
// Returns the bones each piece follows, and which pixels belong to it.
export function pieces(item: Item, src: V[]): { only?: number[]; keep?: (p: V) => boolean }[] {
  if (item.type !== 'top' || item.sleeve !== 'long') return [{}];
  const [ls, rs] = src, [lh, rh] = src.slice(-2);
  const centre = mid(mid(ls, rs), mid(lh, rh)), joint = len(sub(ls, rs)) * 0.11;
  const side = (s: V, h: V, p: V) => (h[0] - s[0]) * (p[1] - s[1]) - (h[1] - s[1]) * (p[0] - s[0]);
  const beyond = (s: V, h: V) => (p: V) => side(s, h, p) * Math.sign(side(s, h, centre)) / len(sub(h, s)) < -len(sub(ls, rs)) * 0.03;
  const left = beyond(ls, lh), right = beyond(rs, rh);
  return [
    { only: [0], keep: p => !left(p) && !right(p) },
    // The circle at the shoulder overlaps the body, so no gap opens when the arm lifts.
    { only: [1, 2], keep: p => left(p) || len(sub(p, ls)) < joint },
    { only: [3, 4], keep: p => right(p) || len(sub(p, rs)) < joint },
  ];
}

// Skinning: every grid vertex follows the bones near it. Sleeves stretch along the arm but keep their width.
export function createWarp(src: V[], grid: Float32Array, type: Item['type'], only?: number[]) {
  const ids = only ?? bones(src, type).map((_, i) => i);
  const pick = (all: Bone[]) => ids.map(i => all[i]);
  const from = pick(bones(src, type));
  const sigma = len(sub(src[0], src[1])) * (ids.length === 2 ? 0.45 : 0.1); // softer at the elbow
  const vertices = Array.from({ length: grid.length / 2 }, (_, i) => {
    const v: V = [grid[2 * i], grid[2 * i + 1]];
    const local = from.map(({ a, b, r0, r1 }) => {
      const d = sub(b, a), o = sub(v, a), l = len(d) || 1;
      const t = (o[0] * d[0] + o[1] * d[1]) / (l * l), c = Math.min(1, Math.max(0, t));
      const away = Math.max(0, len(sub(o, mul(d, c))) - (r0 + (r1 - r0) * c));
      return { t, n: (d[0] * o[1] - d[1] * o[0]) / l, away };
    });
    const nearest = Math.min(...local.map(x => x.away));
    const raw = local.map(x => Math.exp(-((x.away - nearest) / sigma) * 2));
    const total = raw.reduce((x, y) => x + y);
    return local.map((x, j) => ({ t: x.t, n: x.n, w: raw[j] / total }));
  });
  return (dst: V[], out: Float32Array) => {
    const to = pick(bones(dst, type));
    const widths = len(sub(dst[0], dst[1])) / len(sub(src[0], src[1]));
    vertices.forEach((parts, i) => {
      let x = 0, y = 0;
      parts.forEach(({ t, n, w }, j) => {
        const { a, b, r0, r1 } = to[j], d = sub(b, a), l = len(d) || 1;
        // The torso and waist take their width from the body targets at each end.
        const main = type !== 'top' || ids[j] === 0;
        const c = Math.min(1, Math.max(0, t));
        const s = main && type === 'top' ? (r0 / from[j].r0) * (1 - c) + (r1 / from[j].r1) * c : widths;
        x += w * (a[0] + d[0] * t - d[1] / l * n * s);
        y += w * (a[1] + d[1] * t + d[0] / l * n * s);
      });
      out[2 * i] = x; out[2 * i + 1] = y;
    });
  };
}
