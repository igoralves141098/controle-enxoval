'use client';

import React from 'react';
import { getColorTheme } from '@/lib/colors';
import { ENVIRONMENT_ICONS } from '@/lib/icons';
import { cn } from '@/lib/utils';

export interface IconPickerProps {
  value?: string;
  colorKey?: string;
  onChange: (iconKey: string) => void;
}

export function IconPicker({ value, colorKey, onChange }: IconPickerProps) {
  const selectedKey = value ?? 'home';
  const theme = getColorTheme(colorKey);

  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-4">
      {ENVIRONMENT_ICONS.map(({ key, label, Icon }) => {
        const active = selectedKey === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            title={label}
            aria-pressed={active}
            className={cn(
              'flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-[11px] transition-all',
              active
                ? 'font-semibold shadow-sm'
                : 'border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            )}
            style={
              active
                ? {
                    backgroundColor: theme.soft,
                    borderColor: theme.border,
                    color: theme.text,
                  }
                : undefined
            }
          >
            <Icon className="h-4 w-4" />
            <span className="w-full truncate text-center">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
