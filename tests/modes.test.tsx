// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Outfit } from '../src/ui/screens/Outfit';
import { modeFor, neededJoints, type Mode } from '../src/domain/outfit';
import { exampleItems } from '../src/data/exampleItems';

const [tee, , pants, jorts] = exampleItems;
URL.createObjectURL = () => 'blob:test';
URL.revokeObjectURL = () => {};
afterEach(cleanup);
const canOpen = (mode: Mode, top?: typeof tee, bottom?: typeof tee) => {
  cleanup();
  render(<Outfit top={top} bottom={bottom} mode={mode} onMode={() => {}} onBack={() => {}} onMirror={() => {}} />);
  return !(screen.getByRole('button', { name: 'Open mirror' }) as HTMLButtonElement).disabled;
};

it('opens the mirror only when the chosen mode has its items', () => {
  expect(canOpen('full', tee)).toBe(false);
  expect(canOpen('full', tee, pants)).toBe(true);
  expect(canOpen('top', tee)).toBe(true);
  expect(canOpen('top', undefined, pants)).toBe(false);
  expect(canOpen('bottom', undefined, pants)).toBe(true);
});

it('starts in the mode that matches the picks', () => {
  expect(modeFor(undefined, tee)).toBe('top');
  expect(modeFor(undefined, undefined, pants)).toBe('bottom');
  expect(modeFor(undefined, tee, pants)).toBe('full');
  expect(modeFor('top', tee, pants)).toBe('top');
});

it('asks only for the joints the worn garments need', () => {
  expect(neededJoints(tee)).toEqual([5, 6, 11, 12]);
  expect(neededJoints(undefined, jorts)).toEqual([11, 12, 13, 14]);
  expect(neededJoints(tee, pants)).toEqual([5, 6, 11, 12, 15, 16]);
});
