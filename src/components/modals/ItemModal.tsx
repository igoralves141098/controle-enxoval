'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Link2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { itemFormSchema, type ItemFormValues } from '@/lib/schemas';
import {
  formatCentsToInput,
  isSafeHttpUrl,
  maskCurrencyInput,
  parseBRLToCents,
} from '@/lib/utils';
import type { Environment, EnxovalItem, Subcategory } from '@/types/enxoval';

export interface ItemSubmitPayload {
  environmentId: string;
  subcategoryId: string;
  name: string;
  priceInCents: number;
  isPurchased: boolean;
  externalImageUrl: string;
  purchaseUrl: string;
  notes: string;
  imageFile: File | null;
  removeExistingImage: boolean;
}

export interface ItemModalProps {
  open: boolean;
  item: EnxovalItem | null;
  defaultEnvironmentId: string;
  defaultSubcategoryId: string;
  environments: Environment[];
  subcategories: Subcategory[];
  onClose: () => void;
  onSubmit: (payload: ItemSubmitPayload) => Promise<void>;
}

export function ItemModal({
  open,
  item,
  defaultEnvironmentId,
  defaultSubcategoryId,
  environments,
  subcategories,
  onClose,
  onSubmit,
}: ItemModalProps) {
  const isEditing = Boolean(item);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      environmentId: '',
      subcategoryId: '',
      name: '',
      priceFormatted: '0,00',
      isPurchased: false,
      externalImageUrl: '',
      purchaseUrl: '',
      notes: '',
    },
  });

  // Limpa object URL criada para preview local
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  useEffect(() => {
    if (!open) return;

    const initialEnvId =
      item?.environmentId || defaultEnvironmentId || environments[0]?.id || '';
    const envSubs = subcategories.filter((s) => s.environmentId === initialEnvId);
    const initialSubId =
      item?.subcategoryId ||
      (envSubs.some((s) => s.id === defaultSubcategoryId)
        ? defaultSubcategoryId
        : envSubs[0]?.id) ||
      '';

    const existingExternalUrl =
      item?.imageUrl && /^https?:\/\//i.test(item.imageUrl) ? item.imageUrl : '';

    reset({
      environmentId: initialEnvId,
      subcategoryId: initialSubId,
      name: item?.name ?? '',
      priceFormatted: item ? formatCentsToInput(item.priceInCents) : '0,00',
      isPurchased: item?.isPurchased ?? false,
      externalImageUrl: existingExternalUrl,
      purchaseUrl: item?.purchaseUrl ?? '',
      notes: item?.notes ?? '',
    });

    setSelectedFile(null);
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setRemoveExistingImage(false);
    setFileError(null);
  }, [open, item, defaultEnvironmentId, defaultSubcategoryId, environments, subcategories, reset]);

  const watchedEnvironmentId = watch('environmentId');
  const watchedSubcategoryId = watch('subcategoryId');
  const watchedPrice = watch('priceFormatted');
  const watchedExternalImageUrl = watch('externalImageUrl');

  const availableSubcategories = useMemo(
    () => subcategories.filter((sub) => sub.environmentId === watchedEnvironmentId),
    [subcategories, watchedEnvironmentId]
  );

  // Quando muda o ambiente, garante que a subclasse selecionada pertence a ele
  useEffect(() => {
    if (!open) return;
    const stillValid = availableSubcategories.some((sub) => sub.id === watchedSubcategoryId);
    if (!stillValid) {
      setValue('subcategoryId', availableSubcategories[0]?.id ?? '');
    }
  }, [open, availableSubcategories, watchedSubcategoryId, setValue]);

  const trimmedExternalImageUrl = watchedExternalImageUrl?.trim() ?? '';
  const validExternalPreviewUrl =
    trimmedExternalImageUrl.length > 0 && isSafeHttpUrl(trimmedExternalImageUrl)
      ? trimmedExternalImageUrl
      : null;

  const activePreviewUrl =
    localPreviewUrl ??
    validExternalPreviewUrl ??
    (!removeExistingImage ? item?.imageUrl ?? null : null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFileError('Selecione uma imagem válida (JPG, PNG ou WebP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setFileError('A imagem deve ter no máximo 15 MB antes da compressão.');
      return;
    }

    setFileError(null);
    setSelectedFile(file);
    setRemoveExistingImage(false);
    setValue('externalImageUrl', '', { shouldValidate: true });

    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return preview;
    });
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setValue('externalImageUrl', '', { shouldValidate: true });
    if (item?.imageUrl) {
      setRemoveExistingImage(true);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar Item' : 'Novo Item do Enxoval'}
      description={
        isEditing
          ? 'Atualize detalhes, valor, foto ou mova o item para outro ambiente.'
          : 'Cadastre um novo item com valor estimado e foto opcional.'
      }
      maxWidthClassName="max-w-xl"
    >
      <form
        onSubmit={(e) => {
          void handleSubmit(async (values) => {
            await onSubmit({
              environmentId: values.environmentId,
              subcategoryId: values.subcategoryId,
              name: values.name,
              priceInCents: parseBRLToCents(values.priceFormatted),
              isPurchased: values.isPurchased,
              externalImageUrl: values.externalImageUrl,
              purchaseUrl: values.purchaseUrl,
              notes: values.notes,
              imageFile: selectedFile,
              removeExistingImage,
            });
          })(e);
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="item-env">Ambiente</Label>
            <Select id="item-env" {...register('environmentId')}>
              {environments.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.name}
                </option>
              ))}
            </Select>
            {errors.environmentId ? (
              <p className="text-xs text-destructive">{errors.environmentId.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="item-sub">Subclasse</Label>
            <Select
              id="item-sub"
              disabled={availableSubcategories.length === 0}
              {...register('subcategoryId')}
            >
              {availableSubcategories.length === 0 ? (
                <option value="">Nenhuma subclasse neste ambiente</option>
              ) : (
                availableSubcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))
              )}
            </Select>
            {errors.subcategoryId ? (
              <p className="text-xs text-destructive">{errors.subcategoryId.message}</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="item-name">Nome do item</Label>
          <Input
            id="item-name"
            placeholder="Ex: Geladeira Frost Free 400L Inox"
            autoFocus
            {...register('name')}
          />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="item-price">Valor (R$)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                R$
              </span>
              <Input
                id="item-price"
                inputMode="numeric"
                value={watchedPrice}
                onChange={(e) => {
                  const masked = maskCurrencyInput(e.target.value);
                  setValue('priceFormatted', masked, { shouldValidate: true });
                }}
                className="pl-10 text-right font-semibold tabular-nums"
              />
            </div>
            {errors.priceFormatted ? (
              <p className="text-xs text-destructive">{errors.priceFormatted.message}</p>
            ) : null}
          </div>

          <div className="flex items-end pb-1">
            <label className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-muted/40 px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border accent-sage"
                {...register('isPurchased')}
              />
              <span>Item já comprado</span>
            </label>
          </div>
        </div>

        {/* Foto de referência: compressão client-side para Base64 ou URL externa */}
        <div className="space-y-2">
          <Label>Foto de referência (opcional)</Label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {activePreviewUrl ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-card">
                <Image
                  src={activePreviewUrl}
                  alt="Preview do item"
                  fill
                  sizes="64px"
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {selectedFile
                    ? selectedFile.name
                    : validExternalPreviewUrl
                      ? 'Imagem por link externo'
                      : 'Imagem anexada'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {selectedFile
                    ? 'Será comprimida e salva de forma leve no banco.'
                    : 'Você pode substituir ou remover esta foto.'}
                </p>
                <div className="mt-2 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-7 px-2.5 text-xs"
                  >
                    Trocar foto
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearImage}
                    className="h-7 px-2.5 text-xs text-destructive hover:bg-destructive-soft hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remover
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/25 px-4 py-5 text-sm font-medium text-muted-foreground transition-colors hover:border-sage hover:bg-sage-soft/40 hover:text-foreground"
            >
              <ImagePlus className="h-4 w-4 text-sage" />
              <span>Anexar foto (compressão automática)</span>
            </button>
          )}

          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="url"
              placeholder="Ou cole o link direto da imagem (https://...)"
              aria-label="Link direto da imagem"
              className="h-9 pl-8 text-xs"
              value={watchedExternalImageUrl}
              onChange={(e) => {
                const nextValue = e.target.value;
                setValue('externalImageUrl', nextValue, { shouldValidate: true });
                if (nextValue.trim()) {
                  setSelectedFile(null);
                  setLocalPreviewUrl((prev) => {
                    if (prev) URL.revokeObjectURL(prev);
                    return null;
                  });
                  setRemoveExistingImage(false);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }
              }}
            />
          </div>

          {errors.externalImageUrl ? (
            <p className="text-xs text-destructive">{errors.externalImageUrl.message}</p>
          ) : null}
          {fileError ? <p className="text-xs text-destructive">{fileError}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="item-url">Link de referência / loja (opcional)</Label>
          <Input
            id="item-url"
            type="url"
            placeholder="https://..."
            {...register('purchaseUrl')}
          />
          {errors.purchaseUrl ? (
            <p className="text-xs text-destructive">{errors.purchaseUrl.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="item-notes">Observações (opcional)</Label>
          <Textarea
            id="item-notes"
            placeholder="Voltagem, cor, medidas, loja preferida..."
            {...register('notes')}
          />
          {errors.notes ? (
            <p className="text-xs text-destructive">{errors.notes.message}</p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || availableSubcategories.length === 0}
          >
            {isSubmitting
              ? 'Salvando...'
              : isEditing
                ? 'Salvar alterações'
                : 'Adicionar item'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
