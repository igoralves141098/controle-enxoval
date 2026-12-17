'use client';

import React from 'react';
import { ChevronsDownUp, ChevronsUpDown, Plus, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ItemFilterStatus } from '@/types/enxoval';

export interface FilterBarProps {
  status: ItemFilterStatus;
  onStatusChange: (status: ItemFilterStatus) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  counts: {
    all: number;
    pending: number;
    purchased: number;
  };
  onNewEnvironment: () => void;
  allExpanded: boolean;
  onToggleExpandAll: () => void;
  hasEnvironments: boolean;
}

export function FilterBar({
  status,
  onStatusChange,
  searchQuery,
  onSearchChange,
  counts,
  onNewEnvironment,
  allExpanded,
  onToggleExpandAll,
  hasEnvironments,
}: FilterBarProps) {
  const tabs: Array<{ value: ItemFilterStatus; label: string; count: number }> = [
    { value: 'all', label: 'Todos', count: counts.all },
    { value: 'pending', label: 'Pendentes', count: counts.pending },
    { value: 'purchased', label: 'Comprados', count: counts.purchased },
  ];

  return (
    <section
      aria-label="Filtros e busca"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-soft lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-1">
        <div
          role="tablist"
          aria-label="Filtrar itens por status"
          className="inline-flex w-full rounded-xl bg-muted p-1 sm:w-auto"
        >
          {tabs.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusChange(tab.value)}
                className={cn(
                  'flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-initial sm:text-sm',
                  active
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {tab.label}{' '}
                <span
                  className={cn(
                    'ml-1 rounded-full px-1.5 py-0.5 text-[11px] tabular-nums',
                    active ? 'bg-sage-soft text-sage' : 'bg-background/60 text-muted-foreground'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar item por nome ou nota..."
            className="h-10 pl-9 pr-9"
            aria-label="Buscar itens"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {hasEnvironments ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleExpandAll}
            className="h-10"
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="h-4 w-4" />
                <span>Recolher tudo</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-4 w-4" />
                <span>Expandir tudo</span>
              </>
            )}
          </Button>
        ) : null}

        <Button variant="secondary" size="sm" onClick={onNewEnvironment} className="h-10">
          <Plus className="h-4 w-4" />
          <span>Novo Ambiente</span>
        </Button>
      </div>
    </section>
  );
}
