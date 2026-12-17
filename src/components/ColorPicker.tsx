'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { COLOR_PALETTE, getColorTheme } from '@/lib/colors';
import { cn } from '@/lib/utils';

export interface ColorPickerProps {
  value?: string;
  onChange: (colorId: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const activeColor = getColorTheme(value);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2.5">
        {COLOR_PALETTE.map((option) => {
          const isSelected = activeColor.id === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              title={option.label}
              aria-label={`Selecionar cor ${option.label}`}
              aria-pressed={isSelected}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40',
                isSelected ? 'scale-105 ring-2 ring-offset-2 ring-foreground/30' : 'border-transparent'
              )}
              style={{
                backgroundColor: option.accent,
                borderColor: isSelected ? '#FFFFFF' : option.border,
              }}
            >
              {isSelected ? <Check className="h-4 w-4 text-white stroke-[3]" /> : null}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Cor selecionada: <strong className="font-medium text-foreground">{activeColor.label}</strong>
      </p>
    </div>
  );
}
