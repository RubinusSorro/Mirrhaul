// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Root from '../src/app/Root';

vi.mock('../src/app/App', () => ({ default: () => <p>main app</p> }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

it('goes from splash to Continue to the app, with no sign-in', () => {
  vi.useFakeTimers();
  const { container } = render(<Root />);
  expect(container.querySelectorAll('path').length).toBeGreaterThan(5);
  expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
  act(() => { vi.advanceTimersByTime(2800); });
  expect(container.querySelector('input')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByText('main app')).toBeTruthy();
});
