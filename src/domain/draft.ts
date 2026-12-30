// An item being added or edited.
import type { Item, ItemType, Point } from './types';
import { pointsFor } from './pointSpecs';

export interface Draft { type?: ItemType; sleeve?: Item['sleeve']; name: string; points: Record<string, Point> }
export const specsFor = (d: Draft) => d.type && (d.type !== 'top' || d.sleeve) ? pointsFor(d.type, d.sleeve) : [];
export const complete = (d: Draft) => specsFor(d).length > 0 && specsFor(d).every(([k]) => d.points[k]);
export const toFields = (d: Draft) => ({
  name: d.name.trim() || undefined, type: d.type!, sleeve: d.type === 'top' ? d.sleeve : undefined,
  anchors: Object.fromEntries(specsFor(d).map(([k]) => [k, d.points[k]])),
});
