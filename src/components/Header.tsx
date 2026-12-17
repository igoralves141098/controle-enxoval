'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Check, Copy, HeartHandshake, LogOut, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';

export interface HeaderProps {
  onNewItem: () => void;
  canCreateItem: boolean;
}

export function Header({ onNewItem, canCreateItem }: HeaderProps) {
  const { user, household, logout } = useAuth();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopyInvite = async () => {
    if (!household?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(household.inviteCode);
      setCopied(true);
      showToast(`Código ${household.inviteCode} copiado para compartilhar!`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(`Código do convite: ${household.inviteCode}`, 'info');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sage">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-foreground sm:text-lg">
              {household?.name || 'Nosso Enxoval'}
            </h1>
            <p className="hidden text-xs text-muted-foreground sm:block">
              Sincronizado em tempo real para o casal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {household?.inviteCode ? (
            <button
              type="button"
              onClick={() => void handleCopyInvite()}
              title="Copiar código de convite para o parceiro(a)"
              aria-label={`Copiar código de convite ${household.inviteCode}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-sage/50 hover:bg-muted/60 hover:text-foreground sm:h-10 sm:px-3"
            >
              <span className="hidden sm:inline">Convite:</span>
              <span className="font-mono font-semibold tracking-wider text-foreground">
                {household.inviteCode}
              </span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-sage" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          ) : null}

          <Button
            size="sm"
            onClick={onNewItem}
            disabled={!canCreateItem}
            className="h-9 px-3 sm:h-10 sm:px-4"
            title={
              canCreateItem
                ? 'Adicionar novo item ao enxoval'
                : 'Crie um ambiente e uma subclasse antes de adicionar itens'
            }
          >
            <Plus className="h-4 w-4" />
            <span className="hidden xs:inline sm:inline">Novo Item</span>
          </Button>

          {user ? (
            <div className="flex items-center gap-2 border-l border-border pl-2 sm:pl-3">
              {user.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.displayName ?? 'Usuário'}
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                  {(user.displayName ?? user.email ?? 'C').slice(0, 1).toUpperCase()}
                </div>
              )}

              <span className="hidden max-w-[120px] truncate text-xs font-medium text-muted-foreground lg:inline">
                {user.displayName ?? user.email}
              </span>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => void logout()}
                aria-label="Sair da conta"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
