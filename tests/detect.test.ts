import { expect, it } from 'vitest';
import { detectPoints } from '../src/domain/detectPoints';
import { exampleItems } from '../src/data/exampleItems';

// Outlines of the example garments, as polygons on their 300 x 400 canvas.
const shapes = [
  '95 90 125 75 150 87 175 75 205 90 262 145 232 180 215 165 215 285 85 285 85 165 68 180 38 145',
  '105 80 135 65 150 75 165 65 195 80 225 110 262 290 232 298 200 170 200 300 100 300 100 170 68 298 38 290 75 110',
  '105 50 195 50 215 350 170 350 150 130 130 350 85 350',
  '95 110 205 110 228 285 163 285 150 190 137 285 72 285',
];
const inside = (s: string) => {
  const n = s.split(' ').map(Number), p = Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
  return (x: number, y: number) => p.reduce((hit, [ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length];
    return (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !hit : hit;
  }, false);
};

it.each(exampleItems.map((item, i) => [item.name ?? item.type, item, shapes[i]] as const))('places every point on %s', (_, item, shape) => {
  const found = detectPoints(inside(shape), 300, 400, item.type, item.sleeve);
  expect(Object.keys(found).sort()).toEqual(Object.keys(item.anchors).sort());
  for (const [key, p] of Object.entries(item.anchors)) {
    const off = Math.hypot((found[key].x - p.x) * 300, (found[key].y - p.y) * 400);
    expect(off, key).toBeLessThan(28);
  }
});
