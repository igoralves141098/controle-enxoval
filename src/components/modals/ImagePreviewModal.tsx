'use client';

import React from 'react';
import Image from 'next/image';
import { Dialog } from '@/components/ui/dialog';
import { isSafeHttpUrl } from '@/lib/utils';

export interface ImagePreviewModalProps {
  open: boolean;
  imageUrl: string | null;
  itemName: string;
  onClose: () => void;
}

export function ImagePreviewModal({
  open,
  imageUrl,
  itemName,
  onClose,
}: ImagePreviewModalProps) {
  const safeImageUrl =
    imageUrl && (imageUrl.startsWith('data:image/') || isSafeHttpUrl(imageUrl))
      ? imageUrl
      : null;

  return (
    <Dialog
      open={open && Boolean(safeImageUrl)}
      onClose={onClose}
      title={itemName || 'Imagem do item'}
      maxWidthClassName="max-w-xl"
    >
      {safeImageUrl ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src={safeImageUrl}
            alt={itemName}
            fill
            sizes="(max-width: 640px) 100vw, 560px"
            unoptimized
            className="object-contain"
          />
        </div>
      ) : null}
    </Dialog>
  );
}
