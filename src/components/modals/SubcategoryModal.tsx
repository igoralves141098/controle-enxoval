'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ColorPicker } from '@/components/ColorPicker';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label, Select } from '@/components/ui/input';
import { subcategoryFormSchema, type SubcategoryFormValues } from '@/lib/schemas';
import type { Environment, Subcategory } from '@/types/enxoval';

export interface SubcategoryModalProps {
  open: boolean;
  subcategory: Subcategory | null;
  defaultEnvironmentId: string;
  environments: Environment[];
  onClose: () => void;
  onSubmit: (values: SubcategoryFormValues) => Promise<void>;
}

export function SubcategoryModal({
  open,
  subcategory,
  defaultEnvironmentId,
  environments,
  onClose,
  onSubmit,
}: SubcategoryModalProps) {
  const isEditing = Boolean(subcategory);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SubcategoryFormValues>({
    resolver: zodResolver(subcategoryFormSchema),
    defaultValues: {
      environmentId: defaultEnvironmentId,
      name: '',
      color: 'sage',
    },
  });

  useEffect(() => {
    if (open) {
      const targetEnvId =
        subcategory?.environmentId ?? defaultEnvironmentId ?? environments[0]?.id ?? '';
      const parentEnv = environments.find((env) => env.id === targetEnvId);
      reset({
        environmentId: targetEnvId,
        name: subcategory?.name ?? '',
        color: subcategory?.color ?? parentEnv?.color ?? 'sage',
      });
    }
  }, [open, subcategory, defaultEnvironmentId, environments, reset]);

  const selectedColor = watch('color') ?? 'sage';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar Subclasse' : 'Nova Subclasse'}
      description="Agrupe itens por categoria e escolha uma cor para identificá-la."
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
          <Label htmlFor="sub-env">Ambiente</Label>
          <Select id="sub-env" {...register('environmentId')}>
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
          <Label htmlFor="sub-name">Nome da subclasse</Label>
          <Input
            id="sub-name"
            placeholder="Ex: Eletrodomésticos, Cama/Mesa/Banho"
            autoFocus
            {...register('name')}
          />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label>Cor da subclasse</Label>
          <ColorPicker
            value={selectedColor}
            onChange={(colorId) => setValue('color', colorId)}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Criar subclasse'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
