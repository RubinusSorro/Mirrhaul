// Estimates the alignment points from a cutout's outline. Assumes a front-facing, upright garment.
import type { Item, Point } from './types';

export function detectPoints(solid: (x: number, y: number) => boolean, w: number, h: number,
  type: Item['type'], sleeve: Item['sleeve']): Record<string, Point> {
  const px: [number, number][] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) px.push([x, y]);
  if (!px.length) return {};
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (const [x, y] of px) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cx = Math.round((x0 + x1) / 2), height = y1 - y0;
  const out: Record<string, Point> = {};
  const put = (key: string, x: number, y: number) => { out[key] = { x: x / w, y: y / h }; };
  const mean = (list: [number, number][]) => list.reduce((a, p) => [a[0] + p[0] / list.length, a[1] + p[1] / list.length], [0, 0]);
  const run = (y: number) => { // the opaque stretch that crosses the centre
    if (!solid(cx, y)) return null;
    let a = cx, b = cx;
    while (a > 0 && solid(a - 1, y)) a--;
    while (b < w - 1 && solid(b + 1, y)) b++;
    return [a, b];
  };
  const sides = [['left', 1], ['right', -1]] as const; // wearer's left is on the image's right

  if (type !== 'top') {
    const waistY = Math.round(y0 + height * 0.03);
    const waist = run(waistY) ?? [x0, x1];
    for (const [name, s] of sides) {
      const leg = px.filter(([x, y]) => y > y1 - height * 0.05 && (x - cx) * s > 0);
      put(`${name}Waist`, s > 0 ? waist[1] : waist[0], waistY);
      if (leg.length) put(`${name}LegHem`, mean(leg)[0], y1 - height * 0.03);
    }
    return out;
  }

  let hemY = y1;
  while (hemY > y0 && !solid(cx, hemY)) hemY--;
  const body = hemY - y0;
  const widths: number[] = [];
  for (let y = Math.round(y0 + body * 0.55); y < y0 + body * 0.92; y++) { const r = run(y); if (r) widths.push(r[1] - r[0]); }
  widths.sort((a, b) => a - b);
  // Capped, in case the sleeves touch the body in the photo.
  const half = Math.min(widths[Math.floor(widths.length * 0.3)] ?? (x1 - x0), (x1 - x0) * 0.66) / 2;

  for (const [name, s] of sides) {
    const sx = Math.round(cx + s * half * 0.92);
    let sy = y0;
    while (sy < hemY && !solid(sx, sy)) sy++;
    sy += body * 0.04;
    put(`${name}Shoulder`, sx, sy);
    put(`${name}HemCorner`, cx + s * half * 0.93, hemY - body * 0.03);
    const arm = px.filter(([x]) => (x - cx) * s > half * 1.03);
    if (!arm.length) continue;
    const [mx, my] = mean(arm), l = Math.hypot(mx - sx, my - sy) || 1;
    const along = arm.map(([x, y]) => ((x - sx) * (mx - sx) + (y - sy) * (my - sy)) / l);
    const reach = along.reduce((a, b) => Math.max(a, b), 0);
    const band = (from: number, to: number) => arm.filter((_, i) => along[i] >= reach * from && along[i] <= reach * to);
    put(`${name}Cuff`, ...(mean(band(0.9, 1)) as [number, number]));
    const middle = band(0.45, 0.55);
    if (sleeve === 'long' && middle.length) put(`${name}Elbow`, ...(mean(middle) as [number, number]));
  }
  return out;
}
