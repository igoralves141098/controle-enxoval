'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { HeartHandshake, Lock, Mail, Settings, UserPlus } from 'lucide-react';
import { OnboardingScreen } from '@/components/OnboardingScreen';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import {
  loginFormSchema,
  registerFormSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from '@/lib/schemas';
import { cn } from '@/lib/utils';

type AuthTab = 'login' | 'register';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const {
    user,
    householdId,
    loading,
    householdLoading,
    isConfigured,
    missingEnvVars,
    authError,
    clearAuthError,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AuthTab>('login');

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const handleTabChange = (tab: AuthTab) => {
    setActiveTab(tab);
    clearAuthError();
  };

  if (!isConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand-soft text-sand">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Configuração do Firebase pendente
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Para iniciar o controle colaborativo do enxoval, copie{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">.env.example</code> para{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">.env.local</code> e
                preencha as variáveis de ambiente abaixo:
              </p>
            </div>
            <ul className="space-y-1.5 rounded-xl border border-border bg-muted/40 p-3.5 text-xs font-mono text-foreground">
              {missingEnvVars.map((envVar) => (
                <li key={envVar}>• {envVar}</li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              Após salvar o <code className="rounded bg-muted px-1 py-0.5">.env.local</code>,
              reinicie o servidor Next.js.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading || (user && householdLoading)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-sage-border border-t-sage" />
        <p className="text-sm font-medium text-muted-foreground">
          Carregando nosso enxoval...
        </p>
      </div>
    );
  }

  if (!user) {
    const isBusy =
      loginForm.formState.isSubmitting || registerForm.formState.isSubmitting;

    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="space-y-2 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-soft text-sage">
                <HeartHandshake className="h-7 w-7" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Nosso Enxoval
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Checklist colaborativo e planejamento financeiro em tempo real para o casal.
              </p>
            </div>

            {/* Abas Entrar / Criar Conta */}
            <div
              role="tablist"
              aria-label="Modo de acesso"
              className="grid grid-cols-2 rounded-xl bg-muted p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'login'}
                onClick={() => handleTabChange('login')}
                className={cn(
                  'rounded-lg py-2 text-xs font-semibold transition-all sm:text-sm',
                  activeTab === 'login'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                onClick={() => handleTabChange('register')}
                className={cn(
                  'rounded-lg py-2 text-xs font-semibold transition-all sm:text-sm',
                  activeTab === 'register'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Criar Conta
              </button>
            </div>

            {authError ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive-soft p-3 text-left text-xs text-destructive">
                {authError}
              </div>
            ) : null}

            {activeTab === 'login' ? (
              <form
                onSubmit={(e) => {
                  void loginForm.handleSubmit(async (values) => {
                    await signInWithEmail(values.email, values.password);
                  })(e);
                }}
                className="space-y-3.5"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">E-mail</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@exemplo.com"
                    {...loginForm.register('email')}
                  />
                  {loginForm.formState.errors.email ? (
                    <p className="text-xs text-destructive">
                      {loginForm.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Senha</Label>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••"
                    {...loginForm.register('password')}
                  />
                  {loginForm.formState.errors.password ? (
                    <p className="text-xs text-destructive">
                      {loginForm.formState.errors.password.message}
                    </p>
                  ) : null}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
                  <Mail className="h-4 w-4" />
                  {loginForm.formState.isSubmitting ? 'Entrando...' : 'Entrar com E-mail'}
                </Button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  void registerForm.handleSubmit(async (values) => {
                    await signUpWithEmail(
                      values.displayName,
                      values.email,
                      values.password
                    );
                  })(e);
                }}
                className="space-y-3"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Seu nome</Label>
                  <Input
                    id="reg-name"
                    placeholder="Ex: Ana Clara"
                    autoComplete="name"
                    {...registerForm.register('displayName')}
                  />
                  {registerForm.formState.errors.displayName ? (
                    <p className="text-xs text-destructive">
                      {registerForm.formState.errors.displayName.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">E-mail</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@exemplo.com"
                    {...registerForm.register('email')}
                  />
                  {registerForm.formState.errors.email ? (
                    <p className="text-xs text-destructive">
                      {registerForm.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-pass">Senha</Label>
                    <Input
                      id="reg-pass"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Mín. 6 caracteres"
                      {...registerForm.register('password')}
                    />
                    {registerForm.formState.errors.password ? (
                      <p className="text-xs text-destructive">
                        {registerForm.formState.errors.password.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="reg-confirm">Confirmar</Label>
                    <Input
                      id="reg-confirm"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Repita a senha"
                      {...registerForm.register('confirmPassword')}
                    />
                    {registerForm.formState.errors.confirmPassword ? (
                      <p className="text-xs text-destructive">
                        {registerForm.formState.errors.confirmPassword.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
                  <UserPlus className="h-4 w-4" />
                  {registerForm.formState.isSubmitting ? 'Criando conta...' : 'Criar minha conta'}
                </Button>
              </form>
            )}

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-border" />
              <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                ou
              </span>
              <div className="flex-grow border-t border-border" />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              disabled={isBusy}
              onClick={() => void signInWithGoogle()}
            >
              <Lock className="h-4 w-4 text-sage" />
              Entrar com Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!householdId) {
    return <OnboardingScreen />;
  }

  return <>{children}</>;
}
