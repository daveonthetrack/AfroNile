'use client';

import React, { useEffect, useState } from 'react';

const pad = (n: number) => n.toString().padStart(2, '0');

/**
 * Live ticking countdown. Renders dashes on the server and first paint, then
 * ticks every second on the client — so SSR and hydration HTML always match.
 */
export function Countdown({ to }: { to: Date | string }) {
  const target = (typeof to === 'string' ? new Date(to) : to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const left = now === null ? null : Math.max(0, target - now);
  const d = left === null ? null : Math.floor(left / 86_400_000);
  const h = left === null ? null : Math.floor((left % 86_400_000) / 3_600_000);
  const m = left === null ? null : Math.floor((left % 3_600_000) / 60_000);
  const s = left === null ? null : Math.floor((left % 60_000) / 1000);

  const units: [string, number | null][] = [
    ['Days', d],
    ['Hrs', h],
    ['Min', m],
    ['Sec', s],
  ];

  return (
    <div className="countdown" role="timer" aria-live="off">
      {units.map(([label, value], i) => (
        <React.Fragment key={label}>
          {i > 0 && (
            <span className="countdown__sep" aria-hidden="true">
              :
            </span>
          )}
          <span className="countdown__unit">
            <b>{value === null ? '--' : pad(value)}</b>
            <span>{label}</span>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
