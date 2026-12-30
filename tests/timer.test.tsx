// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useCountdown } from '../src/ui/hooks/useCountdown';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });
const tick = () => act(() => { vi.advanceTimersByTime(1000); });

it.each([3, 5, 10])('fires once after %i seconds', seconds => {
  const done = vi.fn(), { result } = renderHook(() => useCountdown(done));
  act(() => result.current[1](seconds));
  for (let i = 1; i < seconds; i++) tick();
  expect(done).not.toHaveBeenCalled();
  tick(); tick();
  expect(done).toHaveBeenCalledTimes(1);
});

it('can be cancelled', () => {
  const done = vi.fn(), { result } = renderHook(() => useCountdown(done));
  act(() => result.current[1](3));
  tick();
  act(() => result.current[1](undefined));
  tick(); tick(); tick();
  expect(done).not.toHaveBeenCalled();
});
