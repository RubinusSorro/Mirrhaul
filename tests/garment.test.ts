import { describe, expect, it } from 'vitest';
import { bodyPoints, createWarp, pieces, sourcePoints } from '../src/domain/garment';
import { exampleItems } from '../src/data/exampleItems';
import { isStoreUrl } from '../src/domain/storeUrl';

const [tee, flannel, pants, jorts] = exampleItems;
const pose = (points: Record<number, [number, number]>) => Array.from({ length: 17 }, (_, i) =>
  points[i] ? { x: points[i][0], y: points[i][1], score: 1 } : { x: 0, y: 0, score: 0 });
const torso = { 5: [360, 200], 6: [240, 200], 11: [340, 380], 12: [260, 380] } as Record<number, [number, number]>;

describe('point mapping', () => {
  it('turns 0 to 1 anchors into image pixels', () => {
    expect(sourcePoints(tee, 300, 400)![0]).toEqual([tee.anchors.leftShoulder.x * 300, tee.anchors.leftShoulder.y * 400]);
  });
  it('rejects a garment with missing points', () => {
    expect(sourcePoints({ ...tee, anchors: {} }, 300, 400)).toBeNull();
  });
  it('hides a garment when the joints it needs are not visible', () => {
    expect(bodyPoints(pose({}), tee, sourcePoints(tee, 300, 400)!)).toBeNull();
    expect(bodyPoints(pose(torso), jorts, sourcePoints(jorts, 300, 400)!)).toBeNull(); // no knees
  });
  it('ends jorts near the knees and long pants at the ankles', () => {
    const legs = pose({ ...torso, 13: [340, 520], 14: [260, 520], 15: [340, 660], 16: [260, 660] });
    expect(bodyPoints(legs, jorts, sourcePoints(jorts, 300, 400)!)![2][1]).toBeCloseTo(508.8);
    expect(bodyPoints(legs, pants, sourcePoints(pants, 300, 400)!)![2]).toEqual([340, 660]);
  });
  it('puts long-sleeve cuffs on the wrists', () => {
    const body = bodyPoints(pose({ ...torso, 7: [450, 200], 8: [150, 200], 9: [540, 200], 10: [60, 200] }),
      flannel, sourcePoints(flannel, 300, 400)!)!;
    expect(body.slice(4, 6)).toEqual([[540, 200], [60, 200]]);
  });
});

describe('scaling', () => {
  const src = sourcePoints(tee, 300, 400)!;
  const width = (p: ReturnType<typeof pose>) => {
    const b = bodyPoints(p, tee, src)!;
    return Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]);
  };
  it('grows the shirt in step with the body', () => {
    const near = pose(Object.fromEntries(Object.entries(torso).map(([k, [x, y]]) => [k, [x * 2, y * 2]])));
    expect(width(near)).toBeCloseTo(width(pose(torso)) * 2);
  });
  it('leaves the grid unchanged when the body matches the garment', () => {
    const grid = new Float32Array([60, 80, 150, 200, 240, 300]), out = new Float32Array(6);
    createWarp(src, grid, 'top')(src, out);
    out.forEach((v, i) => expect(v).toBeCloseTo(grid[i], 2));
  });
});

describe('long sleeves', () => {
  it('keeps the body and each sleeve as separate pieces', () => {
    const src = sourcePoints(flannel, 300, 400)!, [body, left, right] = pieces(flannel, src);
    expect(body.keep!([150, 200])).toBe(true);
    expect(body.keep!([255, 260])).toBe(false);
    expect(left.keep!([255, 260])).toBe(true);
    expect(right.keep!([45, 260])).toBe(true);
  });
  it('does not cut other garments', () => expect(pieces(tee, sourcePoints(tee, 300, 400)!)).toHaveLength(1));
});

it('accepts only http and https store links', () => {
  expect(isStoreUrl('https://example.com/tee')).toBe(true);
  expect(isStoreUrl('javascript:alert(1)')).toBe(false);
  expect(isStoreUrl('example.com')).toBe(false);
});

it('gives the same result when a left and right point were tapped the other way round', () => {
  const { leftHemCorner, rightHemCorner } = flannel.anchors;
  const swapped = { ...flannel, anchors: { ...flannel.anchors, leftHemCorner: rightHemCorner, rightHemCorner: leftHemCorner } };
  expect(sourcePoints(swapped, 300, 400)).toEqual(sourcePoints(flannel, 300, 400));
});
