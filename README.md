<div align="center">

# 🏡 Nosso Enxoval — Planejamento Colaborativo

### Checklist Interativo, Gestão Financeira & Sincronização em Tempo Real para Casais

![Next.js](https://img.shields.io/badge/Next.js-14+-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Lucide React](https://img.shields.io/badge/Lucide_React-Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)

![Verde Sálvia](https://img.shields.io/badge/Verde_Sálvia-%234A6B57-4A6B57?style=flat-square)
![Areia](https://img.shields.io/badge/Areia-%23C89F74-C89F74?style=flat-square)
![iOS Safari](https://img.shields.io/badge/iOS_Safari-Compatível-4A6B57?style=flat-square&logo=apple&logoColor=white)

**Organização para a casa nova.** Plataforma web responsiva desenvolvida para que casais planejem o enxoval juntos em tempo real, com isolamento multi-casal por código de convite, controle financeiro automatizado, personalização visual por ambiente e suporte completo ao plano gratuito do Firebase.

</div>

---

## 📌 Sobre o Projeto

O **Nosso Enxoval** foi projetado com arquitetura **multi-tenant (multi-casal)** integrada ao **Cloud Firestore** e **Firebase Authentication**. Qualquer casal pode criar sua própria conta, iniciar um espaço de enxoval isolado e compartilhar um **código de convite de 6 caracteres** para que ambos acompanhem e editem a lista simultaneamente pelo celular ou computador.

A plataforma estrutura o planejamento em uma hierarquia de **3 níveis** (**Ambiente > Subclasse > Item**), com cálculo automático de orçamento (**Total Já Gasto**, **Total Planejado** e **Saldo Restante**), barras de progresso dinâmicas e upload de fotos otimizadas em Base64 — dispensando o uso do Firebase Storage e mantendo o projeto 100% no plano Spark gratuito.

---

## ✨ Principais Funcionalidades

- 🏗️ **Arquitetura Multi-Casal (`households`) & Isolamento de Dados**
  - Autenticação completa com abas **Entrar** e **Criar Conta** (E-mail/Senha com validação Zod + login via **Google**).
  - Ao acessar pela primeira vez, o usuário escolhe entre **Criar meu enxoval** (gerando um `inviteCode` único de 6 caracteres) ou **Entrar com código de convite** no espaço do parceiro(a).
  - Badge discreto no cabeçalho para visualizar e copiar o código de convite com um clique.
  - Isolamento estrito no Firestore: cada usuário lê e altera apenas os dados do `householdId` ao qual seu `uid` pertence.

- 🎨 **Personalização Visual (Cores & Ícones Editáveis)**
  - **Cabeçalhos Sólidos de Alto Contraste:** cada ambiente exibe seu cabeçalho preenchido com uma cor escura/saturada da paleta curada, texto e ícones em branco, badge do ícone em branco e botão **+ Subclasse** em destaque para diferenciação imediata na rolagem.
  - **Paleta Curada:** seleção rápida por quadradinhos/bolinhas visuais (Verde Sálvia, Terracota/Areia, Azul Sereno, Lavanda Suave, Rosa Queimado, Mostarda Suave, Cinza Ardósia e Verde Eucalipto) tanto na criação quanto na edição de **Ambientes** e **Subclasses**.
  - **Seletor Visual de Ícones (`IconPicker`):** ícones do `lucide-react` mapeados para cômodos da casa (`BedDouble`, `BedSingle`, `Lamp`, `UtensilsCrossed`, `ChefHat`, `Sofa`, `Tv`, `Utensils`, `Armchair`, `WashingMachine`, `Droplets`, `Bath`, `ShowerHead`, `Briefcase`, `Home`, `Sparkles`).

- 🗂️ **Hierarquia em 3 Níveis & CRUD Completo**
  - Cadastro, edição, exclusão e reordenação de **Ambientes**, **Subclasses** e **Itens**.
  - Filtros rápidos na barra principal: **Todos**, **Pendentes**, **Comprados** e busca textual por nome ou observação.
  - Ação de **Recolher/Expandir tudo
