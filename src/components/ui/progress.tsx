import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressProps {
  value: number;
  className?: string;
  indicatorClassName?: string;
  indicatorStyle?: React.CSSProperties;
  label?: string;
}

export function Progress({
  value,
  className,
  indicatorClassName,
  indicatorStyle,
  label,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progresso'}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      <div
        className={cn(
          'h-full rounded-full bg-sage transition-all duration-300 ease-out',
          indicatorClassName
        )}
        style={{ width: `${clamped}%`, ...indicatorStyle }}
      />
    </div>
  );
}
