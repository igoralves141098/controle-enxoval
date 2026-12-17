'use client';

import React from 'react';
import { Home, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export interface EmptyStateSeedProps {
  seeding: boolean;
  onSeedDefault: () => void;
  onCreateFirstEnvironment: () => void;
}

export function EmptyStateSeed({
  seeding,
  onSeedDefault,
  onCreateFirstEnvironment,
}: EmptyStateSeedProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-soft text-sage">
          <Home className="h-7 w-7" />
        </div>

        <h2 className="mt-4 text-xl font-bold text-foreground">
          Comecem a planejar a casa nova
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          O banco ainda está vazio. Vocês podem carregar automaticamente os 8 ambientes padrão
          (Quarto Casal, Quarto de Hóspedes, 3º Quarto, Cozinha, Sala de Jantar, Sala de Estar,
          Área de Serviço e Banheiros) com subclasses sugeridas — e editar tudo livremente depois.
        </p>

        <div className="mt-6 flex w-full max-w-md flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Button
            size="lg"
            onClick={onSeedDefault}
            disabled={seeding}
            className="w-full sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            {seeding ? 'Criando estrutura...' : 'Carregar Enxoval Padrão (8 Ambientes)'}
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={onCreateFirstEnvironment}
            disabled={seeding}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Criar do zero
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
