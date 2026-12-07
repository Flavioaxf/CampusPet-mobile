<div align="center">

<img src="image/logo.png" alt="CampusPet Logo" width="150" />

<br/>

# CampusPet

**Sistema de Gestão de Animais do Campus**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)](https://capacitorjs.com/)

<br/>

> 🏫 **Projeto de Extensão · UERN — Universidade do Estado do Rio Grande do Norte**
>
> *Convivência com animais no Campus de Natal: registro, acompanhamento e ações educativas envolvendo a comunidade acadêmica e circunvizinha*

<br/>

[Sobre](#-sobre-o-projeto) · [Funcionalidades](#-funcionalidades) · [Tecnologias](#️-tecnologias-utilizadas) · [Arquitetura](#️-arquitetura) · [Instalação](#-instalação-e-execução) · [Equipe](#-integrantes)

</div>

> [!WARNING]
> **Versão arquivada, sem manutenção.** Este repositório guarda a versão do CampusPet desenvolvida para a disciplina de Programação para Dispositivos Móveis (UERN, 2026/1) e apresentada em trabalhos acadêmicos. O projeto não recebe mais atualizações nem está em uso.
>
> - Os serviços externos (Firebase e EmailJS) foram desativados. As chaves e os identificadores foram removidos do código e do histórico e aparecem como `REMOVIDO`, por isso os aplicativos não funcionam como estão.
> - Há limitações conhecidas que não serão corrigidas aqui, como a senha provisória do cadastro de voluntários e a falta de regras de acesso do Firestore versionadas.
> - O projeto continua no [CampusPet-next](https://github.com/Flavioaxf/CampusPet-next), com uma nova arquitetura.

---

## 📖 Sobre o Projeto

O **CampusPet** é uma plataforma **web e mobile** centralizada para gerenciar o ecossistema de proteção animal no campus da UERN. O sistema substitui processos manuais e planilhas por uma solução integrada em nuvem, conectando gestão clínica, controle financeiro e engajamento público em uma única plataforma.

O sistema é composto por duas interfaces principais:

| Interface | Descrição |
|:---------:|-----------|
| 🔧 **Back-Office** | Sistema de gestão operacional e financeira acessado por Gestores e Voluntários autenticados. Engloba controle de prontuários médicos, rastreamento geolocalizado via Smart Tags, gestão de despesas e fluxos de aprovação de dados. |
| 🌐 **Portal Público** | Canal de comunicação com a sociedade, focado em transparência financeira, conscientização, captação de recursos (doações) e vitrine interativa de adoção com filtros. |

### 🎯 Objetivo

Digitalizar e centralizar todo o ecossistema de cuidado animal no campus universitário, promovendo **transparência**, **rastreabilidade** e **engajamento** da comunidade acadêmica e da sociedade — conectando animais do campus ao lar certo, com prestação de contas em tempo real.

---

## 📱 Telas do Sistema

<div align="center">

<h4>🌐 Portal Público</h4>

<img src="image/portal.png" alt="Tela inicial do Portal Público do CampusPet" width="720" />

<sub>Landing page do Portal Público — vitrine de adoção, transparência e doações</sub>

<br/><br/>

<table>
  <tr>
    <td align="center"><h4>🔧 Painel do Gestor</h4></td>
    <td align="center"><h4>📱 App do Voluntário</h4></td>
  </tr>
  <tr>
    <td align="center">
      <img src="image/gestor.png" alt="Dashboard do Painel Administrativo (Gestor)" width="520" />
      <br/><br/>
      <sub>Dashboard do Back-Office — visão geral financeira, população e ocorrências</sub>
    </td>
    <td align="center">
      <img src="image/voluntario.png" alt="Tela inicial do App do Voluntário" width="200" />
      <br/><br/>
      <sub>App de campo PWA — ações rápidas, alertas e monitoramento</sub>
    </td>
  </tr>
</table>

<br/>

</div>

---

## ✨ Funcionalidades

O CampusPet é organizado em **8 domínios funcionais**, cobrindo 26 requisitos funcionais:

<details>
<summary><strong>🔐 Gestão de Usuários e Autenticação</strong></summary>

<br/>

- Login seguro via e-mail e senha com token JWT (expiração de 8 horas)
- Bloqueio automático após 5 tentativas falhas consecutivas (15 minutos)
- Recuperação de senha por link único com validade de 1 hora
- CRUD completo de contas de Voluntários pelo Gestor
- Convite de novos Voluntários por e-mail com link de ativação (48 horas)

</details>

<details>
<summary><strong>🐾 Gestão de Animais e Prontuários</strong></summary>

<br/>

- Cadastro completo de animais (foto, espécie, pelagem, sexo, idade, status)
- Prontuários médicos com histórico de vacinas, vermífugos, pesagens e tratamentos
- Controle de despesas vinculadas a cada animal
- Gestão de status de adoção com workflow de aprovação
- Acompanhamento pós-adoção (follow-up) com anexos
- Registro formal e irreversível de óbito

</details>

<details>
<summary><strong>📍 Rastreamento e Geolocalização</strong></summary>

<br/>

- Sincronização periódica de localização via API REST de Smart Tags (GPS/BLE)
- Pareamento lógico de Smart Tags a prontuários de animais
- Mapeamento de pontos de alimentação (bebedouros e comedouros) com link de rota via Google Maps
- Alerta automático ao Gestor em caso de indisponibilidade da API (> 30 minutos)

</details>

<details>
<summary><strong>💰 Gestão Financeira e Transparência</strong></summary>

<br/>

- Recebimento automático de doações via Webhook HTTPS autenticado com HMAC-SHA256
- Registro manual de doações (dinheiro, ração, medicamento, outros)
- CRUD de contas financeiras e categorias de despesas
- Estorno de doações com justificativa obrigatória e registro de auditoria imutável
- Sincronização automática com o Portal de Transparência (delay máximo: 5 minutos)

</details>

<details>
<summary><strong>🏕️ Operação em Campo</strong></summary>

<br/>

- Registro de vistorias em pontos de alimentação com tipo de tarefa e data/hora automáticos
- Reporte rápido de ocorrências críticas (animal ferido, falta de ração, abandono, etc.)
- Notificação imediata ao Gestor por e-mail em até 2 minutos
- Alerta visual para pontos sem vistoria há mais de 24 horas

</details>

<details>
<summary><strong>🔔 Notificações e Alertas</strong></summary>

<br/>

- Notificações por e-mail para Gestores em eventos críticos
- Notificação de aprovação ou rejeição de pendências para Voluntários (com justificativa)
- Supressão de notificações duplicadas (janela de 5 minutos)
- Preferências de notificação configuráveis pelo Gestor

</details>

<details>
<summary><strong>📊 Relatórios Gerenciais</strong></summary>

<br/>

- Geração e exportação de relatórios em **PDF** e **CSV**
- Tipos: balanço financeiro, custos por animal, histórico de adoções, ocorrências, animais por status/espécie e auditoria de alterações
- Filtro por intervalo de datas
- Log de auditoria imutável de todas as operações do sistema

</details>

<details>
<summary><strong>🌐 Portal Público</strong></summary>

<br/>

- Vitrine de adoção com galeria filtrada por espécie, sexo, pelagem e faixa etária
- Dashboard de transparência financeira com gráficos de doações vs. despesas
- Repositório de legislação de proteção animal
- Informações institucionais e campanhas com arquivamento automático por data de término

</details>

---

## 🛠️ Tecnologias Utilizadas

<div align="center">

| Categoria | Tecnologia |
|:---------:|:----------:|
| **Linguagem** | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) |
| **Framework** | ![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black) |
| **Build Tool** | ![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=flat-square&logo=vite&logoColor=white) |
| **Estilização** | ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) |
| **Componentes UI** | ![shadcn/ui](https://img.shields.io/badge/shadcn/ui-000000?style=flat-square&logo=shadcnui&logoColor=white) ![MUI](https://img.shields.io/badge/MUI-007FFF?style=flat-square&logo=mui&logoColor=white) |
| **Animações** | ![Framer Motion](https://img.shields.io/badge/Motion-0055FF?style=flat-square&logo=framer&logoColor=white) |
| **Roteamento** | ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white) |
| **Backend / BaaS** | ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black) |
| **Banco de Dados** | ![Firestore](https://img.shields.io/badge/Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black) |
| **Mapas** | ![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white) |
| **PDF** | ![jsPDF](https://img.shields.io/badge/jsPDF-EC2025?style=flat-square&logo=adobeacrobatreader&logoColor=white) |
| **E-mail** | ![EmailJS](https://img.shields.io/badge/EmailJS-FF6550?style=flat-square&logo=maildotru&logoColor=white) |
| **Gráficos** | ![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=flat-square&logo=chartdotjs&logoColor=white) |
| **Formulários** | ![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=flat-square&logo=reacthookform&logoColor=white) |
| **PWA** | ![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white) |
| **Mobile** | ![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=flat-square&logo=capacitor&logoColor=white) |
| **Versionamento** | ![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white) ![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white) |

</div>

### Padrões e Conformidade

| Padrão | Descrição |
|:------:|-----------|
| 🏗️ **Arquitetura** | Monorepo com três aplicações React independentes |
| 🔒 **Controle de Acesso** | RBAC (Role-Based Access Control) via Firebase Authentication |
| 🎨 **Design System** | shadcn/ui (Radix UI) com tema customizado |
| 📱 **Responsividade** | Mobile-first design com Tailwind CSS |
| 🛡️ **Privacidade** | LGPD — Lei nº 13.709/2018 |

---

## 🏗️ Arquitetura

O CampusPet é um **monorepo** contendo três aplicações React independentes, cada uma direcionada a um perfil de usuário:

```
┌─────────────────────────────────────────────────────────┐
│                    MONOREPO (GitHub)                     │
├─────────────────┬──────────────────┬────────────────────┤
│   CampusPet/    │  CampusPet-adm/  │ CampusPet-         │
│  Portal Público │  Painel Admin    │  Voluntário/       │
│  (Landing Page) │  (Back-Office)   │  (App de Campo)    │
│  React + Vite   │  React + Vite    │  React + Vite      │
│                 │  + Leaflet       │  + Leaflet + PWA   │
│                 │  + jsPDF         │  + Capacitor       │
└────────┬────────┴────────┬─────────┴──────────┬─────────┘
         │                 │                    │
         └─────────────────┼────────────────────┘
                           │
              ┌────────────▼────────────┐
              │     Firebase (BaaS)     │
              ├─────────────────────────┤
              │  Firestore (NoSQL DB)   │
              │  Authentication         │
              └─────────────────────────┘
```

---

## 📦 Requisitos

Antes de executar o projeto, certifique-se de ter instalado:

| Requisito | Versão |
|:---------:|:------:|
| [Node.js](https://nodejs.org/) | v18+ |
| [npm](https://www.npmjs.com/) | Incluído com o Node.js |
| [Firebase Console](https://console.firebase.google.com/) | Conta e projeto configurados |

---

## 🚀 Instalação e Execução

O repositório contém **três aplicações independentes**. Cada uma deve ser instalada e executada separadamente:

```bash
# 1. Clone o repositório
git clone https://github.com/Flavioaxf/CampusPet-mobile.git
cd CampusPet-mobile
```

### 🌐 Portal Público (`CampusPet/`)

```bash
cd CampusPet
npm install
npm run dev
```

### 🔧 Painel Administrativo (`CampusPet-adm/`)

```bash
cd CampusPet-adm
npm install
npm run dev
```

### 📱 App do Voluntário (`CampusPet-Voluntário/`)

```bash
cd CampusPet-Voluntário
npm install
npm run dev
```

Cada aplicação estará disponível em `http://localhost:5173` (porta padrão do Vite).

> 💡 **Dica:** Para executar mais de uma aplicação simultaneamente, abra terminais separados — o Vite atribuirá portas incrementais automaticamente (5173, 5174, 5175...).

---

## 🔐 Configuração do Firebase

As credenciais do Firebase estão configuradas diretamente nos arquivos `src/lib/firebase.ts` de cada aplicação. Para utilizar seu próprio projeto Firebase, atualize as credenciais nesses arquivos:

```typescript
// src/lib/firebase.ts
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO_ID",
  storageBucket: "SEU_PROJETO.firebasestorage.app",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};
```

**Arquivos que precisam ser atualizados:**

- 📂 `CampusPet/src/lib/firebase.ts`
- 📂 `CampusPet-adm/src/lib/firebase.ts`
- 📂 `CampusPet-Voluntário/src/lib/firebase.ts`

> ⚠️ **Atenção:** Em produção, recomenda-se migrar as credenciais para variáveis de ambiente para evitar exposição no código-fonte.

---

## 📁 Estrutura do Projeto

```
CampusPet-mobile/
├── 🌐 CampusPet/                   # Portal Público (Landing Page)
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx              # Componente raiz
│   │   │   └── components/          # Seções da landing page
│   │   │       ├── HeroSection.tsx
│   │   │       ├── AboutSection.tsx
│   │   │       ├── AdoptionSection.tsx
│   │   │       ├── TransparencySection.tsx
│   │   │       ├── DonationsSection.tsx
│   │   │       ├── LegalSection.tsx
│   │   │       └── ui/              # Componentes shadcn/ui
│   │   ├── lib/
│   │   │   └── firebase.ts          # Configuração do Firebase
│   │   └── styles/                  # CSS e temas
│   ├── package.json
│   └── vite.config.ts
│
├── 🔧 CampusPet-adm/               # Painel Administrativo (Gestor)
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx
│   │   │   ├── routes.tsx           # Rotas da aplicação
│   │   │   ├── components/          # Layout e componentes UI
│   │   │   └── pages/               # Páginas do sistema
│   │   │       ├── Dashboard.tsx
│   │   │       ├── AnimalList.tsx
│   │   │       ├── MedicalRecord.tsx
│   │   │       ├── Donations.tsx
│   │   │       ├── Expenses.tsx
│   │   │       ├── FieldMap.tsx
│   │   │       ├── Volunteers.tsx
│   │   │       ├── Approvals.tsx
│   │   │       ├── Reports.tsx
│   │   │       └── Login.tsx
│   │   ├── lib/
│   │   │   └── firebase.ts
│   │   └── styles/
│   ├── package.json
│   └── vite.config.ts
│
├── 📱 CampusPet-Voluntário/         # App de Campo (Voluntário · PWA)
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx
│   │   │   ├── routes.tsx
│   │   │   ├── context/             # Contextos (Auth, Theme)
│   │   │   └── components/          # Telas do app
│   │   │       ├── Home.tsx
│   │   │       ├── AnimalList.tsx
│   │   │       ├── AnimalProfile.tsx
│   │   │       ├── AnimalRegister.tsx
│   │   │       ├── Inspection.tsx
│   │   │       ├── ReportOccurrence.tsx
│   │   │       ├── Notifications.tsx
│   │   │       ├── Profile.tsx
│   │   │       └── Login.tsx
│   │   ├── lib/
│   │   │   └── firebase.ts
│   │   └── styles/
│   ├── capacitor.config.json        # Config Capacitor (mobile nativo)
│   ├── package.json
│   └── vite.config.ts               # Inclui config PWA
│
├── 📄 README.md
└── 🖼️ image/
    ├── logo.png
    ├── portal.png
    ├── gestor.png
    └── voluntario.png
```

---

## 👥 Perfis de Usuário

<div align="center">

| | Perfil | Acesso | Responsabilidades |
|:-:|:------:|:------:|-------------------|
| 🛡️ | **Gestor** | Total — todas as funcionalidades do back-office | Aprovação de alterações de Voluntários; controle financeiro; relatórios; gestão de contas da equipe; pareamento de Smart Tags; configuração do sistema |
| 🤝 | **Voluntário** | Parcial — operações sujeitas à aprovação do Gestor | Registro de tarefas diárias; reporte de ocorrências; inserção de dados clínicos e financeiros (pendentes de aprovação) |
| 👤 | **Público Externo** | Somente Portal Público — sem autenticação | Busca de animais para adoção; visualização do dashboard de transparência; doações; consulta de legislação |

</div>

---

## 📄 Documentação

A documentação técnica completa do projeto está disponível nos seguintes artefatos:

| Documento | Versão | Descrição |
|:---------:|:------:| ----------|
| 📘 **SRS** — Software Requirements Specification | `v3.0` (Abr. 2026) | 26 Requisitos Funcionais, 21 Requisitos Não Funcionais e 6 Regras de Negócio |
| 📗 **UCM** — Use Case Modeling | `v3.0` (Abr. 2026) | 26 Casos de Uso detalhados com fluxos principal, alternativos e diagramas UML por domínio |

> Os documentos seguem os padrões **UML 2.x**, **IEEE 29148**, **IEEE 830** e **ISO/IEC 25010**.

---

## 👨‍💻 Integrantes

<div align="center">

| | Nome | GitHub |
|:-:|:----:|:------:|
| <img src="https://github.com/mateusnriy.png" width="50" style="border-radius:50%"/> | **Mateus Gomes Neri** | [![GitHub](https://img.shields.io/badge/@mateusnriy-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/mateusnriy) |
| <img src="https://github.com/Flavioaxf.png" width="50" style="border-radius:50%"/> | **Flavio de Aguiar Xavier Filho** | [![GitHub](https://img.shields.io/badge/@Flavioaxf-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Flavioaxf) |

</div>

---

<div align="center">

<img src="image/logo.png" alt="CampusPet" width="60" />

<br/>

**CampusPet** · UERN · 2026

*Digitalizando o cuidado, rastreando o afeto, prestando contas à comunidade.* 🐾

<br/>

</div>
