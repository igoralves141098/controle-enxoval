'use client';

import React from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ItemRow } from '@/components/ItemRow';
import { getColorTheme } from '@/lib/colors';
import { calculateTotals, formatBRL } from '@/lib/utils';
import type { EnxovalItem, Subcategory } from '@/types/enxoval';

export interface SubcategorySectionProps {
  subcategory: Subcategory;
  environmentColor?: string;
  allItemsInSubcategory: EnxovalItem[];
  visibleItems: EnxovalItem[];
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (subcategory: Subcategory, direction: 'up' | 'down') => void;
  onEditSubcategory: (subcategory: Subcategory) => void;
  onDeleteSubcategory: (subcategory: Subcategory, itemCount: number) => void;
  onAddItem: (environmentId: string, subcategoryId: string) => void;
  onTogglePurchased: (item: EnxovalItem) => Promise<void>;
  onEditItem: (item: EnxovalItem) => void;
  onDeleteItem: (item: EnxovalItem) => void;
  onPreviewImage: (imageUrl: string, itemName: string) => void;
}

export function SubcategorySection({
  subcategory,
  environmentColor,
  allItemsInSubcategory,
  visibleItems,
  canMoveUp,
  canMoveDown,
  onMove,
  onEditSubcategory,
  onDeleteSubcategory,
  onAddItem,
  onTogglePurchased,
  onEditItem,
  onDeleteItem,
  onPreviewImage,
}: SubcategorySectionProps) {
  const totals = calculateTotals(allItemsInSubcategory);
  const theme = getColorTheme(subcategory.color ?? environmentColor);

  return (
    <div className="rounded-xl border border-border/80 bg-[#FCFBF8] p-3 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: theme.soft,
                borderColor: theme.border,
                color: theme.text,
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.accent }}
                aria-hidden="true"
              />
              <span className="truncate">{subcategory.name}</span>
            </span>

            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
              {totals.purchasedCount}/{totals.totalCount}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
            <span>
              Gasto:{' '}
              <strong className="font-semibold" style={{ color: theme.text }}>
                {formatBRL(totals.spentCents)}
              </strong>
            </span>
            <span>
              Planejado:{' '}
              <strong className="font-semibold text-foreground">
                {formatBRL(totals.plannedCents)}
              </strong>
            </span>
            <span className="text-[11px]">{totals.itemProgressPercent}%</span>
          </div>

          <Progress
            value={totals.itemProgressPercent}
            className="mt-2 h-1.5 max-w-xs"
            indicatorStyle={{ backgroundColor: theme.accent }}
            label={`Progresso de ${subcategory.name}`}
          />
        </div>

        <div className="flex items-center justify-between gap-1 sm:justify-end">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onMove(subcategory, 'up')}
              disabled={!canMoveUp}
              aria-label={`Mover ${subcategory.name} para cima`}
              title="Mover para cima"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMove(subcategory, 'down')}
              disabled={!canMoveDown}
              aria-label={`Mover ${subcategory.name} para baixo`}
              title="Mover para baixo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onEditSubcategory(subcategory)}
              aria-label={`Editar ${subcategory.name}`}
              title="Editar subclasse"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteSubcategory(subcategory, allItemsInSubcategory.length)}
              aria-label={`Excluir ${subcategory.name}`}
              title="Excluir subclasse"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddItem(subcategory.environmentId, subcategory.id)}
            className="h-8 px-2.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Item</span>
          </Button>
        </div>
      </div>

      {visibleItems.length > 0 ? (
        <div className="mt-3 space-y-2">
          {visibleItems.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onTogglePurchased={onTogglePurchased}
              onEdit={onEditItem}
              onDelete={onDeleteItem}
              onPreviewImage={onPreviewImage}
            />
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-lg border border-dashed border-border bg-card/60 px-3 py-2.5 text-center text-xs text-muted-foreground">
          {allItemsInSubcategory.length === 0
            ? 'Nenhum item cadastrado nesta subclasse ainda.'
            : 'Nenhum item corresponde ao filtro atual.'}
        </p>
      )}
    </div>
  );
}
