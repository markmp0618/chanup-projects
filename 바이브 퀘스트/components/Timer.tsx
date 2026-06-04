'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  totalSeconds: number;
  running: boolean;
  onExpire: () => void;
  onTick?: (remaining: number) => void;
}

export default function Timer({ totalSeconds, running, onExpire, onTick }: Props) {
  const [remaining, setRemaining] = useState(totalSeconds);
  // Timestamp-based to prevent drift under background tab throttling
  const endsAtRef = useRef(Date.now() + totalSeconds * 1000);
  const firedRef = useRef(false);
  const runningRef = useRef(running);
  const onExpireRef = useRef(onExpire);
  const onTickRef = useRef(onTick);

  // Keep runningRef in sync without restarting the interval
  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    onExpireRef.current = onExpire;
    onTickRef.current = onTick;
  }, [onExpire, onTick]);

  useEffect(() => {
    endsAtRef.current = Date.now() + totalSeconds * 1000;
    firedRef.current = false;
    setRemaining(totalSeconds);
    onTickRef.current?.(totalSeconds);
  }, [totalSeconds]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!runningRef.current) return;

      const left = Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      onTickRef.current?.(left);

      if (left === 0 && !firedRef.current) {
        firedRef.current = true;
        clearInterval(id);
        onExpireRef.current();
      }
    }, 1000);

    return () => clearInterval(id);
  }, []);

  const ratio = remaining / totalSeconds;
  const pct = Math.round(ratio * 100);
  const isUrgent = ratio < 0.25;

  const timeColor =
    ratio > 0.5 ? 'text-success' : ratio > 0.25 ? 'text-warning' : 'text-danger';
  const barColor =
    ratio > 0.5 ? 'bg-success' : ratio > 0.25 ? 'bg-warning' : 'bg-danger';

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div
        className={`font-mono text-2xl font-bold tabular-nums ${timeColor} ${
          isUrgent ? 'animate-pulse' : ''
        }`}
      >
        {mm}:{ss}
      </div>
      <div className="h-2 w-36 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-zinc-400 dark:text-zinc-500">
        {pct}% 남음
      </p>
    </div>
  );
}
