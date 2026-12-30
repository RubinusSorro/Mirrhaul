// Which points each garment needs, in tapping order.
import type { Item } from './types';

export type Spec = [key: string, label: string, x: number, y: number]; // x, y place the dot on the diagram
// Left and right are the wearer's, so "left" sits on the right of a front-facing photo.
const pair = (name: string, label: string, x: number, y: number): Spec[] => [
  [`left${name}`, `your left ${label}`, x, y], [`right${name}`, `your right ${label}`, 100 - x, y]];
export function pointsFor(type: Item['type'], sleeve: Item['sleeve']): Spec[] {
  if (type !== 'top') return [...pair('Waist', 'waist corner', 68, 10), ...pair('LegHem', 'leg hem', 68, 90)];
  const long = sleeve === 'long';
  return [...pair('Shoulder', 'shoulder', 69, 18),
    ...(long ? pair('Elbow', 'elbow', 82, 48) : []),
    ...pair('Cuff', 'cuff', long ? 90 : 88, long ? 76 : 36),
    ...pair('HemCorner', 'hem corner', 67, 88)];
}
