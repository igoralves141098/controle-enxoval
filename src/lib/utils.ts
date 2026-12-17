import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { EnxovalItem, FinancialTotals } from '@/types/enxoval';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatBRL(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.trunc(cents) : 0;
  return brlFormatter.format(safeCents / 100);
}

export function formatCentsToInput(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.max(0, Math.trunc(cents)) : 0;
  const reais = Math.floor(safeCents / 100);
  const centavos = safeCents % 100;
  const formattedReais = reais.toLocaleString('pt-BR');
  return `${formattedReais},${String(centavos).padStart(2, '0')}`;
}

export function maskCurrencyInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return '0,00';
  }
  // Limita a 11 dígitos (até R$ 999.999.999,99) evitando overflow de inteiro seguro
  const clamped = digits.slice(0, 11);
  const cents = Number.parseInt(clamped, 10);
  return formatCentsToInput(Number.isNaN(cents) ? 0 : cents);
}

export function parseBRLToCents(formatted: string): number {
  const trimmed = formatted.trim();
  if (!trimmed) return 0;

  // Se houver vírgula, tratamos formato brasileiro (ex: 1.250,90)
  if (trimmed.includes(',')) {
    const cleaned = trimmed.replace(/\./g, '').replace(/[^\d,]/g, '');
    const [reaisPart = '0', centsPart = '00'] = cleaned.split(',');
    const reais = Number.parseInt(reaisPart || '0', 10);
    const normalizedCents = centsPart.padEnd(2, '0').slice(0, 2);
    const centavos = Number.parseInt(normalizedCents || '0', 10);
    if (Number.isNaN(reais) || Number.isNaN(centavos)) return 0;
    return Math.max(0, reais * 100 + centavos);
  }

  // Sem vírgula: extrai apenas os dígitos (comportamento compatível com máscara)
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
}

export function calculateTotals(items: EnxovalItem[]): FinancialTotals {
  let plannedCents = 0;
  let spentCents = 0;
  let purchasedCount = 0;

  for (const item of items) {
    const price = Number.isFinite(item.priceInCents) ? Math.max(0, Math.trunc(item.priceInCents)) : 0;
    plannedCents += price;
    if (item.isPurchased) {
      spentCents += price;
      purchasedCount += 1;
    }
  }

  const totalCount = items.length;
  const remainingCents = Math.max(0, plannedCents - spentCents);
  const itemProgressPercent = totalCount > 0 ? Math.round((purchasedCount / totalCount) * 100) : 0;
  const budgetProgressPercent = plannedCents > 0 ? Math.round((spentCents / plannedCents) * 100) : 0;

  return {
    plannedCents,
    spentCents,
    remainingCents,
    totalCount,
    purchasedCount,
    itemProgressPercent,
    budgetProgressPercent,
  };
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
