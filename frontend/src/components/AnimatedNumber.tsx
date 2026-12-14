import { useEffect, useRef, useState } from 'react';

/** Counts up to `value` with an ease-out curve whenever it changes. */
export default function AnimatedNumber({
  value,
  currency = false,
  duration = 1100,
  delay = 0,
}: {
  value: number;
  currency?: boolean;
  duration?: number;
  delay?: number;
}) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      fromRef.current = value;
      return;
    }
    const from = fromRef.current;
    let raf = 0;
    let startTime: number | null = null;
    const step = (now: number) => {
      if (startTime === null) startTime = now + delay;
      const elapsed = now - startTime;
      if (elapsed < 0) {
        raf = requestAnimationFrame(step);
        return;
      }
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (value - from) * eased);
      setDisplay(current);
      fromRef.current = current;
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, delay]);

  return (
    <span className="tabular-nums">
      {currency ? `₹${display.toLocaleString('en-IN')}` : display.toLocaleString('en-IN')}
    </span>
  );
}
