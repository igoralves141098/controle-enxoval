# Nosso Enxoval v2 — Controle Financeiro e Checklist Colaborativo

Aplicação web Mobile-First desenvolvida com Next.js (App Router), TypeScript estrito, Tailwind CSS e Firebase (100% compatível com o plano gratuito Spark: Authentication E-mail/Senha + Google e Cloud Firestore em tempo real) para múltiplos casais planejarem o enxoval com isolamento total de dados.

## Principais Recursos da v2

- **Multi-Casal com Isolamento de Dados**: cada usuário cria seu próprio enxoval (`households`) e compartilha um código de convite de 6 caracteres com o(a) parceiro(a) para sincronizarem em tempo real nas subcoleções isoladas `households/{householdId}/...`.
- **Autenticação Completa**: suporte a cadastro e login por **E-mail/Senha** além do **Login com Google**.
- **Personalização Visual**: paleta curada de 8 cores harmônicas e seletor visual de ícones (`IconPicker`) para Ambientes e Subclasses.
- **100% Plano Gratuito Spark (Sem Firebase Storage)**: fotos anexadas são redimensionadas (máx. 800px) e comprimidas no navegador para Data URL Base64 leve (alvo `<= 150 KB`, limite `< 300 KB`) ou link externo no campo `imageUrl` do Firestore.

## Desenvolvimento Local

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Copie `.env.example` para `.env.local` e preencha as 5 chaves do Firebase (`NEXT_PUBLIC_FIREBASE_*`).
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## Configuração no Firebase Console

1. Em **Authentication -> Sign-in method**, ative os provedores **E-mail/senha** e **Google**.
2. Em **Cloud Firestore -> Regras**, publique o conteúdo de `firestore.rules`.
