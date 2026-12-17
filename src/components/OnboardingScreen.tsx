'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { HeartHandshake, KeyRound, LogOut, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import {
  createHouseholdSchema,
  joinHouseholdSchema,
  type CreateHouseholdFormValues,
  type JoinHouseholdFormValues,
} from '@/lib/schemas';
import {
  createHouseholdForUser,
  joinHouseholdByCode,
} from '@/services/household.service';

export function OnboardingScreen() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [actionError, setActionError] = useState<string | null>(null);

  const createForm = useForm<CreateHouseholdFormValues>({
    resolver: zodResolver(createHouseholdSchema),
    defaultValues: { name: '' },
  });

  const joinForm = useForm<JoinHouseholdFormValues>({
    resolver: zodResolver(joinHouseholdSchema),
    defaultValues: { inviteCode: '' },
  });

  const handleCreate = async (values: CreateHouseholdFormValues) => {
    if (!user) return;
    setActionError(null);
    try {
      const { inviteCode } = await createHouseholdForUser(
        {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        },
        values.name
      );
      showToast(`Enxoval criado! Código de convite: ${inviteCode}`);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível criar seu enxoval. Tente novamente.'
      );
    }
  };

  const handleJoin = async (values: JoinHouseholdFormValues) => {
    if (!user) return;
    setActionError(null);
    try {
      await joinHouseholdByCode(
        {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        },
        values.inviteCode
      );
      showToast('Você entrou no enxoval com sucesso!');
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar com este código.'
      );
    }
  };

  const firstName =
    user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Olá';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-soft text-sage">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Boas-vindas, {firstName}!
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Crie um novo espaço para o casal ou entre usando o código do seu parceiro(a).
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => void logout()}
            className="shrink-0"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>

        {actionError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive-soft px-4 py-3 text-xs text-destructive sm:text-sm">
            {actionError}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Opção 1: Criar novo enxoval */}
          <Card className="border-sage-border/80">
            <CardContent className="flex h-full flex-col justify-between space-y-4 p-5 sm:p-6">
              <div className="space-y-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-sage">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-foreground sm:text-lg">
                  Criar meu enxoval
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Comece um planejamento novo e gere um código de convite exclusivo para
                  compartilhar com seu noivo(a).
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  void createForm.handleSubmit(handleCreate)(e);
                }}
                className="space-y-3"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="household-name">Nome do enxoval</Label>
                  <Input
                    id="household-name"
                    placeholder="Ex: Enxoval da Ana & João"
                    {...createForm.register('name')}
                  />
                  {createForm.formState.errors.name ? (
                    <p className="text-xs text-destructive">
                      {createForm.formState.errors.name.message}
                    </p>
                  ) : null}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    createForm.formState.isSubmitting || joinForm.formState.isSubmitting
                  }
                >
                  <Users className="h-4 w-4" />
                  {createForm.formState.isSubmitting ? 'Criando...' : 'Criar meu enxoval'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Opção 2: Entrar com código de convite */}
          <Card>
            <CardContent className="flex h-full flex-col justify-between space-y-4 p-5 sm:p-6">
              <div className="space-y-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand-soft text-sand">
                  <KeyRound className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-foreground sm:text-lg">
                  Entrar com código de convite
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Seu parceiro(a) já criou o enxoval? Cole o código de 6 caracteres para
                  sincronizarem a mesma lista em tempo real.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  void joinForm.handleSubmit(handleJoin)(e);
                }}
                className="space-y-3"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="invite-code">Código de convite</Label>
                  <Input
                    id="invite-code"
                    placeholder="Ex: A7K9M2"
                    maxLength={6}
                    className="font-mono uppercase tracking-[0.2em]"
                    {...joinForm.register('inviteCode')}
                  />
                  {joinForm.formState.errors.inviteCode ? (
                    <p className="text-xs text-destructive">
                      {joinForm.formState.errors.inviteCode.message}
                    </p>
                  ) : null}
                </div>

                <Button
                  type="submit"
                  variant="secondary"
                  className="w-full"
                  disabled={
                    joinForm.formState.isSubmitting || createForm.formState.isSubmitting
                  }
                >
                  <KeyRound className="h-4 w-4" />
                  {joinForm.formState.isSubmitting ? 'Entrando...' : 'Entrar no enxoval'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
