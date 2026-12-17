'use client';

import React from 'react';
import { CheckCircle2, Clock, Wallet } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatBRL } from '@/lib/utils';
import type { FinancialTotals } from '@/types/enxoval';

export interface DashboardSummaryProps {
  totals: FinancialTotals;
}

export function DashboardSummary({ totals }: DashboardSummaryProps) {
  return (
    <section aria-label="Resumo financeiro do enxoval" className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="border-sage-border bg-sage-soft/65">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-sage">
                Total Já Gasto
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage text-sage-foreground">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatBRL(totals.spentCents)}
            </p>
            <p className="mt-1 text-xs text-sage">
              {totals.budgetProgressPercent}% do orçamento planejado já realizado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Total Planejado
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-foreground">
                <Wallet className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatBRL(totals.plannedCents)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {totals.totalCount} {totals.totalCount === 1 ? 'item cadastrado' : 'itens cadastrados'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-sand-border bg-sand-soft/70">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-sand">
                Saldo Restante
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-white">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatBRL(totals.remainingCents)}
            </p>
            <p className="mt-1 text-xs text-sand">
              {totals.totalCount - totals.purchasedCount}{' '}
              {totals.totalCount - totals.purchasedCount === 1
                ? 'item pendente'
                : 'itens pendentes'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <span className="text-sm font-semibold text-foreground">Progresso do Checklist</span>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {totals.purchasedCount} de {totals.totalCount} itens ({totals.itemProgressPercent}%)
            </span>
          </div>
          <div className="w-full sm:max-w-md">
            <Progress value={totals.itemProgressPercent} label="Progresso geral do enxoval" />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
