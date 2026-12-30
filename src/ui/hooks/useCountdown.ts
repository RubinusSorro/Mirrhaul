import { useEffect, useState } from 'react';

// Counts down one second at a time, then calls onDone. Set undefined to cancel.
export function useCountdown(onDone: () => void) {
  const [left, setLeft] = useState<number>();
  useEffect(() => {
    if (left === undefined) return;
    if (left === 0) return onDone();
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, setLeft] as const;
}
