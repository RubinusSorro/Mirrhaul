import type { Item } from './types';

export type Mode = 'full' | 'top' | 'bottom';
export type Picked = { top?: string; bottom?: string };

// Until one is chosen, the mode follows what has been picked.
export const modeFor = (chosen: Mode | undefined, top?: Item, bottom?: Item): Mode =>
  chosen ?? (top && !bottom ? 'top' : bottom && !top ? 'bottom' : 'full');

// MoveNet joints that must be visible for the chosen garments.
export function neededJoints(top?: Item, bottom?: Item): number[] {
  const legs = !bottom ? [] : bottom.type === 'pants' ? [15, 16] : [13, 14];
  return [...new Set([...(top ? [5, 6] : []), 11, 12, ...legs])];
}
