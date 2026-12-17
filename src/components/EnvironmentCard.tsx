'use client';

import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  FolderPlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SubcategorySection } from '@/components/SubcategorySection';
import { getColorTheme } from '@/lib/colors';
import { getEnvironmentIcon } from '@/lib/icons';
import { calculateTotals, cn, formatBRL } from '@/lib/utils';
import type { Environment, EnxovalItem, Subcategory } from '@/types/enxoval';

export interface EnvironmentCardProps {
  environment: Environment;
  subcategories: Subcategory[];
  allItemsInEnvironment: EnxovalItem[];
  filteredItemsBySubcategory: Map<string, EnxovalItem[]>;
  allItemsBySubcategory: Map<string, EnxovalItem[]>;
  expanded: boolean;
  onToggleExpand: (environmentId: string) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveEnvironment: (environment: Environment, direction: 'up' | 'down') => void;
  onEditEnvironment: (environment: Environment) => void;
  onDeleteEnvironment: (
    environment: Environment,
    subcategoryCount: number,
    itemCount: number
  ) => void;
  onAddSubcategory: (environmentId: string) => void;
  onMoveSubcategory: (subcategory: Subcategory, direction: 'up' | 'down') => void;
  onEditSubcategory: (subcategory: Subcategory) => void;
  onDeleteSubcategory: (subcategory: Subcategory, itemCount: number) => void;
  onAddItem: (environmentId: string, subcategoryId: string) => void;
  onTogglePurchased: (item: EnxovalItem) => Promise<void>;
  onEditItem: (item: EnxovalItem) => void;
  onDeleteItem: (item: EnxovalItem) => void;
  onPreviewImage: (imageUrl: string, itemName: string) => void;
  hasActiveFilter: boolean;
}

export function EnvironmentCard({
  environment,
  subcategories,
  allItemsInEnvironment,
  filteredItemsBySubcategory,
  allItemsBySubcategory,
  expanded,
  onToggleExpand,
  canMoveUp,
  canMoveDown,
  onMoveEnvironment,
  onEditEnvironment,
  onDeleteEnvironment,
  onAddSubcategory,
  onMoveSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
  onAddItem,
  onTogglePurchased,
  onEditItem,
  onDeleteItem,
  onPreviewImage,
  hasActiveFilter,
}: EnvironmentCardProps) {
  const Icon = getEnvironmentIcon(environment.icon);
  const theme = getColorTheme(environment.color);
  const totals = calculateTotals(allItemsInEnvironment);

  // Quando há busca ou filtro de status ativo, mostra apenas subclasses com itens correspondentes
  const visibleSubcategories = hasActiveFilter
    ? subcategories.filter((sub) => (filteredItemsBySubcategory.get(sub.id)?.length ?? 0) > 0)
    : subcategories;

  return (
    <Card className="overflow-hidden" style={{ borderColor: theme.border }}>
      <div
        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        style={{ backgroundColor: theme.text }}
      >
        <button
          type="button"
          onClick={() => onToggleExpand(environment.id)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-none"
        >
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm"
            style={{ color: theme.text }}
          >
            <Icon className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-base font-bold text-white sm:text-lg">
                {environment.name}
              </h3>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-white/80 transition-transform duration-200',
                  expanded && 'rotate-180'
                )}
              />
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85 tabular-nums">
              <span>
                Gasto:{' '}
                <strong className="font-semibold text-white">
                  {formatBRL(totals.spentCents)}
                </strong>
              </span>
              <span>
                Planejado:{' '}
                <strong className="font-semibold text-white">
                  {formatBRL(totals.plannedCents)}
                </strong>
              </span>
              <span>
                {totals.purchasedCount}/{totals.totalCount}{' '}
                {totals.totalCount === 1 ? 'item' : 'itens'} ({totals.itemProgressPercent}%)
              </span>
            </div>

            <Progress
              value={totals.itemProgressPercent}
              className="mt-2.5 h-1.5 max-w-md bg-white/25"
              indicatorStyle={{ backgroundColor: '#FFFFFF' }}
              label={`Progresso de ${environment.name}`}
            />
          </div>
        </button>

        <div className="flex items-center justify-between gap-1.5 border-t border-white/20 pt-2.5 sm:border-t-0 sm:pt-0">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onMoveEnvironment(environment, 'up')}
              disabled={!canMoveUp}
              aria-label={`Mover ${environment.name} para cima`}
              title="Mover ambiente para cima"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white disabled:opacity-35"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onMoveEnvironment(environment, 'down')}
              disabled={!canMoveDown}
              aria-label={`Mover ${environment.name} para baixo`}
              title="Mover ambiente para baixo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white disabled:opacity-35"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onEditEnvironment(environment)}
              aria-label={`Editar ${environment.name}`}
              title="Editar ambiente"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                onDeleteEnvironment(
                  environment,
                  subcategories.length,
                  allItemsInEnvironment.length
                )
              }
              aria-label={`Excluir ${environment.name}`}
              title="Excluir ambiente"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-red-500/35 hover:text-white"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddSubcategory(environment.id)}
            className="h-8 border-transparent bg-white px-2.5 text-xs text-stone-800 shadow-sm hover:bg-stone-50"
          >
            <FolderPlus className="h-3.5 w-3.5" style={{ color: theme.text }} />
            <span>Subclasse</span>
          </Button>
        </div>
      </div>

      {expanded ? (
        <div className="space-y-3 bg-card p-3.5 sm:p-4">
          {visibleSubcategories.length > 0 ? (
            visibleSubcategories.map((sub, index) => (
              <SubcategorySection
                key={sub.id}
                subcategory={sub}
                environmentColor={environment.color}
                allItemsInSubcategory={allItemsBySubcategory.get(sub.id) ?? []}
                visibleItems={filteredItemsBySubcategory.get(sub.id) ?? []}
                canMoveUp={!hasActiveFilter && index > 0}
                canMoveDown={!hasActiveFilter && index < visibleSubcategories.length - 1}
                onMove={onMoveSubcategory}
                onEditSubcategory={onEditSubcategory}
                onDeleteSubcategory={onDeleteSubcategory}
                onAddItem={onAddItem}
                onTogglePurchased={onTogglePurchased}
                onEditItem={onEditItem}
                onDeleteItem={onDeleteItem}
                onPreviewImage={onPreviewImage}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card p-6 text-center">
              <p className="text-xs text-muted-foreground">
                {subcategories.length === 0
                  ? 'Este ambiente ainda não possui subclasses.'
                  : 'Nenhum item neste ambiente corresponde ao filtro atual.'}
              </p>
              {subcategories.length === 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAddSubcategory(environment.id)}
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  Adicionar primeira subclasse
                </Button>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </Card>
  );
}
