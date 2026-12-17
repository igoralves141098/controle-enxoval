'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Check, ExternalLink, ImageOff, Pencil, Trash2 } from 'lucide-react';
import { cn, formatBRL, isSafeHttpUrl } from '@/lib/utils';
import type { EnxovalItem } from '@/types/enxoval';

export interface ItemRowProps {
  item: EnxovalItem;
  onTogglePurchased: (item: EnxovalItem) => Promise<void>;
  onEdit: (item: EnxovalItem) => void;
  onDelete: (item: EnxovalItem) => void;
  onPreviewImage: (imageUrl: string, itemName: string) => void;
}

function isRenderableImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return url.startsWith('data:image/') || isSafeHttpUrl(url);
}

export function ItemRow({
  item,
  onTogglePurchased,
  onEdit,
  onDelete,
  onPreviewImage,
}: ItemRowProps) {
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    if (toggling) return;
    setToggling(true);
    try {
      await onTogglePurchased(item);
    } finally {
      setToggling(false);
    }
  };

  const hasSafeLink = Boolean(item.purchaseUrl && isSafeHttpUrl(item.purchaseUrl));
  const hasImage = isRenderableImageUrl(item.imageUrl);

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-xl border p-3 transition-colors sm:items-center sm:gap-3.5',
        item.isPurchased
          ? 'border-sage-border/70 bg-sage-soft/40'
          : 'border-border bg-card hover:border-[#DCD6CC]'
      )}
    >
      {/* Checkbox touch-friendly */}
      <button
        type="button"
        role="checkbox"
        aria-checked={item.isPurchased}
        aria-label={
          item.isPurchased
            ? `Marcar ${item.name} como pendente`
            : `Marcar ${item.name} como comprado`
        }
        disabled={toggling}
        onClick={() => void handleToggle()}
        className="-m-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/40 disabled:opacity-60"
      >
        <span
          className={cn(
            'flex h-5 w-5 items-center justify-center rounded-md border transition-all',
            item.isPurchased
              ? 'border-sage bg-sage text-sage-foreground shadow-sm'
              : 'border-[#C8C0B4] bg-card group-hover:border-sage'
          )}
        >
          {item.isPurchased ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : null}
        </span>
      </button>

      {/* Thumbnail com preview */}
      {hasImage && item.imageUrl ? (
        <button
          type="button"
          onClick={() => onPreviewImage(item.imageUrl!, item.name)}
          aria-label={`Ampliar foto de ${item.name}`}
          className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-muted transition-transform hover:scale-[1.03] sm:h-13 sm:w-13"
        >
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="52px"
            unoptimized
            className="object-cover"
          />
        </button>
      ) : (
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-border bg-muted/45 text-muted-foreground/60"
        >
          <ImageOff className="h-4 w-4" />
        </div>
      )}

      {/* Conteúdo principal */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <p
              className={cn(
                'truncate text-sm font-medium transition-colors',
                item.isPurchased
                  ? 'text-muted-foreground line-through decoration-sage/60'
                  : 'text-foreground'
              )}
            >
              {item.name}
            </p>
            {item.notes ? (
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.notes}</p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <span
              className={cn(
                'text-sm font-semibold tabular-nums',
                item.isPurchased ? 'text-sage' : 'text-foreground'
              )}
            >
              {formatBRL(item.priceInCents)}
            </span>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {hasSafeLink ? (
              <a
                href={item.purchaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-muted/80 px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
              >
                <ExternalLink className="h-3 w-3 text-sage" />
                <span>Ver loja</span>
              </a>
            ) : null}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label={`Editar ${item.name}`}
              title="Editar ou mover item"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label={`Excluir ${item.name}`}
              title="Excluir item"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
