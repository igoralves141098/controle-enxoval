'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ColorPicker } from '@/components/ColorPicker';
import { IconPicker } from '@/components/IconPicker';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { environmentFormSchema, type EnvironmentFormValues } from '@/lib/schemas';
import type { Environment } from '@/types/enxoval';

export interface EnvironmentModalProps {
  open: boolean;
  environment: Environment | null;
  onClose: () => void;
  onSubmit: (values: EnvironmentFormValues) => Promise<void>;
}

export function EnvironmentModal({
  open,
  environment,
  onClose,
  onSubmit,
}: EnvironmentModalProps) {
  const isEditing = Boolean(environment);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnvironmentFormValues>({
    resolver: zodResolver(environmentFormSchema),
    defaultValues: {
      name: '',
      icon: 'home',
      color: 'sage',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: environment?.name ?? '',
        icon: environment?.icon ?? 'home',
        color: environment?.color ?? 'sage',
      });
    }
  }, [open, environment, reset]);

  const selectedIcon = watch('icon') ?? 'home';
  const selectedColor = watch('color') ?? 'sage';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar Ambiente' : 'Novo Ambiente'}
      description="Personalize o nome, a cor e o ícone deste ambiente."
    >
      <form
        onSubmit={(e) => {
          void handleSubmit(async (values) => {
            await onSubmit(values);
          })(e);
        }}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="env-name">Nome do ambiente</Label>
          <Input
            id="env-name"
            placeholder="Ex: Varanda Gourmet"
            autoFocus
            {...register('name')}
          />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label>Cor do ambiente</Label>
          <ColorPicker
            value={selectedColor}
            onChange={(colorId) => setValue('color', colorId)}
          />
        </div>

        <div className="space-y-2">
          <Label>Ícone</Label>
          <IconPicker
            value={selectedIcon}
            colorKey={selectedColor}
            onChange={(iconKey) => setValue('icon', iconKey)}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Criar ambiente'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
