<div align="center">

# 🐾 CampusPet

### Sistema de Gestão de Animais do Campus

**Projeto de Extensão · UERN — Universidade do Estado do Rio Grande do Norte**  
*Convivência com animais no Campus de Natal: registro, acompanhamento e ações educativas envolvendo a comunidade acadêmica e circunvizinha*

---

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow?style=for-the-badge)
![Versão](https://img.shields.io/badge/Versão-3.0-blue?style=for-the-badge)
![Licença](https://img.shields.io/badge/Licença-Interno-lightgrey?style=for-the-badge)
![UERN](https://img.shields.io/badge/Instituição-UERN-green?style=for-the-badge)

</div>

---

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Tela Inicial](#-tela-inicial)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Requisitos](#-requisitos)
- [Instalação e Execução](#-instalação-e-execução)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Perfis de Usuário](#-perfis-de-usuário)
- [Documentação](#-documentação)
- [Integrantes](#-integrantes)

---

## 📖 Sobre o Projeto

O **CampusPet** é uma plataforma **web e mobile** centralizada para gerenciar o ecossistema de proteção animal no campus da UERN. O sistema substitui processos manuais e planilhas por uma solução integrada em nuvem, conectando gestão clínica, controle financeiro e engajamento público em uma única plataforma.

O sistema é composto por duas interfaces principais:

| Interface | Descrição |
|-----------|-----------|
| **Back-Office** | Sistema de gestão operacional e financeira acessado por Gestores e Voluntários autenticados. Engloba controle de prontuários médicos, rastreamento geolocalizado via Smart Tags, gestão de despesas e fluxos de aprovação de dados. |
| **Portal Público** | Canal de comunicação com a sociedade, focado em transparência financeira, conscientização, captação de recursos (doações) e vitrine interativa de adoção com filtros. |

### 🎯 Objetivo

Digitalizar e centralizar todo o ecossistema de cuidado animal no campus universitário, promovendo **transparência**, **rastreabilidade** e **engajamento** da comunidade acadêmica e da sociedade — conectando animais do campus ao lar certo, com prestação de contas em tempo real.

---

## 📱 Tela Inicial

<!-- Adicione abaixo o print ou wireframe da tela inicial do aplicativo -->
<!-- Salve a imagem na pasta /assets/images/ do repositório e atualize o caminho -->

<div align="center">

![Tela Inicial do CampusPet](assets/images/tela-inicial.png)

*Tela inicial do CampusPet*

</div>

---

## ✨ Funcionalidades

O CampusPet é organizado em **8 domínios funcionais**, cobrindo 26 requisitos funcionais:

<details>
<summary><strong>🔐 Gestão de Usuários e Autenticação</strong></summary>

- Login seguro via e-mail e senha com token JWT (expiração de 8 horas)
- Bloqueio automático após 5 tentativas falhas consecutivas (15 minutos)
- Recuperação de senha por link único com validade de 1 hora
- CRUD completo de contas de Voluntários pelo Gestor
- Convite de novos Voluntários por e-mail com link de ativação (48 horas)

</details>

<details>
<summary><strong>🐾 Gestão de Animais e Prontuários</strong></summary>

- Cadastro completo de animais (foto, espécie, pelagem, sexo, idade, status)
- Prontuários médicos com histórico de vacinas, vermífugos, pesagens e tratamentos
- Controle de despesas vinculadas a cada animal
- Gestão de status de adoção com workflow de aprovação
- Acompanhamento pós-adoção (follow-up) com anexos
- Registro formal e irreversível de óbito

</details>

<details>
<summary><strong>📍 Rastreamento e Geolocalização</strong></summary>

- Sincronização periódica de localização via API REST de Smart Tags (GPS/BLE)
- Pareamento lógico de Smart Tags a prontuários de animais
- Mapeamento de pontos de alimentação (bebedouros e comedouros) com link de rota via Google Maps
- Alerta automático ao Gestor em caso de indisponibilidade da API (> 30 minutos)

</details>

<details>
<summary><strong>💰 Gestão Financeira e Transparência</strong></summary>

- Recebimento automático de doações via Webhook HTTPS autenticado com HMAC-SHA256
- Registro manual de doações (dinheiro, ração, medicamento, outros)
- CRUD de contas financeiras e categorias de despesas
- Estorno de doações com justificativa obrigatória e registro de auditoria imutável
- Sincronização automática com o Portal de Transparência (delay máximo: 5 minutos)

</details>

<details>
<summary><strong>🏕️ Operação em Campo</strong></summary>

- Registro de vistorias em pontos de alimentação com tipo de tarefa e data/hora automáticos
- Reporte rápido de ocorrências críticas (animal ferido, falta de ração, abandono, etc.)
- Notificação imediata ao Gestor por e-mail em até 2 minutos
- Alerta visual para pontos sem vistoria há mais de 24 horas

</details>

<details>
<summary><strong>🔔 Notificações e Alertas</strong></summary>

- Notificações por e-mail para Gestores em eventos críticos
- Notificação de aprovação ou rejeição de pendências para Voluntários (com justificativa)
- Supressão de notificações duplicadas (janela de 5 minutos)
- Preferências de notificação configuráveis pelo Gestor

</details>

<details>
<summary><strong>📊 Relatórios Gerenciais</strong></summary>

- Geração e exportação de relatórios em **PDF** e **CSV**
- Tipos: balanço financeiro, custos por animal, histórico de adoções, ocorrências, animais por status/espécie e auditoria de alterações
- Filtro por intervalo de datas
- Log de auditoria imutável de todas as operações do sistema

</details>

<details>
<summary><strong>🌐 Portal Público</strong></summary>

- Vitrine de adoção com galeria filtrada por espécie, sexo, pelagem e faixa etária
- Dashboard de transparência financeira com gráficos de doações vs. despesas
- Repositório de legislação de proteção animal
- Informações institucionais e campanhas com arquivamento automático por data de término

</details>

---

## 🛠️ Tecnologias Utilizadas

<div align="center">

| Categoria | Tecnologia |
|-----------|-----------|
| **Plataforma** | Web e Mobile (responsivo, mobile-first) |
| **Backend / BaaS** | Firebase (Firestore + Authentication) |
| **Autenticação** | JWT (JSON Web Token) — expiração de 8h |
| **Segurança de Webhooks** | HMAC-SHA256 |
| **Armazenamento** | Firebase Firestore (NoSQL) |
| **Protocolo** | HTTPS / TLS 1.2+ |
| **Mapas** | Google Maps (links de rota) |
| **Rastreamento** | API REST — Smart Tags (GPS/BLE) |
| **Exportação** | PDF e CSV (UTF-8) |
| **Containerização** | Docker + docker-compose |
| **Controle de Versão** | Git / GitHub |
| **Documentação de API** | OpenAPI 3.0 (Swagger) em `/api/docs` |
| **Monitoramento** | Uptime Robot |

</div>

### Padrões e Conformidade

- **Arquitetura:** Repository Pattern com separação em camadas
- **Controle de Acesso:** RBAC (Role-Based Access Control)
- **Segurança:** OWASP Top 10 (2021)
- **Acessibilidade:** WCAG 2.1 nível AA (Portal Público)
- **Privacidade:** LGPD — Lei nº 13.709/2018

---

## 🏗️ Arquitetura

O CampusPet adota o **Repository Pattern** como padrão arquitetural central, organizado em camadas:

```
┌─────────────────────────────────────────────────┐
│              CLIENTES (Web / Mobile)            │
│         Back-Office │ Portal Público            │
└─────────────────┬───────────────────────────────┘
                  │ HTTPS / TLS 1.2+
┌─────────────────▼───────────────────────────────┐
│              API REST  /api/v1/...              │
│  ┌────────────────────────────────────────────┐ │
│  │          Lógica de Negócio                 │ │
│  │  (RN-01 a RN-06 · 26 Casos de Uso)        │ │
│  └────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────┐ │
│  │        Repository Pattern                  │ │
│  │  Pet · Usuario · Adocao · Doacao           │ │
│  └────────────────────────────────────────────┘ │
└──────────┬─────────────┬───────────┬────────────┘
           │             │           │
    ┌──────▼──────┐ ┌───▼────┐ ┌───▼─────────────┐
    │  Firestore  │ │Firebase│ │  Serviços Ext.   │
    │  (NoSQL)    │ │  Auth  │ │  Smart Tags API  │
    └─────────────┘ └────────┘ │  Webhook Pgto.  │
                               │  Google Maps    │
                               │  E-mail SMTP    │
                               └─────────────────┘
```

---

## 📦 Requisitos

Antes de executar o projeto, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/) (v18 ou superior)
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/) (recomendado)
- Conta e projeto configurados no [Firebase Console](https://console.firebase.google.com/)

---

## 🚀 Instalação e Execução

### Opção 1 — Com Docker (recomendado)

```bash
# 1. Clone o repositório
git clone https://github.com/<usuario>/campuspet.git
cd campuspet

# 2. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas credenciais (ver seção abaixo)

# 3. Suba o ambiente completo
docker-compose up
```

### Opção 2 — Sem Docker

```bash
# 1. Clone o repositório
git clone https://github.com/<usuario>/campuspet.git
cd campuspet

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas credenciais (ver seção abaixo)

# 4. Execute em modo de desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.  
A documentação da API (Swagger) estará disponível em `http://localhost:3000/api/docs`.

---

## 🔐 Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com base no `.env.example`:

```env
# Firebase
FIREBASE_API_KEY=sua_api_key
FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
FIREBASE_PROJECT_ID=seu_projeto_id
FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com

# Autenticação
JWT_SECRET=seu_segredo_jwt
JWT_EXPIRATION=8h

# Webhook de Pagamento
HMAC_SECRET=seu_segredo_hmac

# Serviço de E-mail
EMAIL_SERVICE_KEY=sua_chave_email
EMAIL_FROM=noreply@campuspet.uern.br

# Smart Tags
SMART_TAG_API_URL=https://api.fabricante-smarttag.com
SMART_TAG_API_KEY=sua_chave_api
SMART_TAG_SYNC_INTERVAL=10

# Porta
PORT=3000
```

> ⚠️ **Nunca** commite o arquivo `.env` no repositório. Ele já está incluído no `.gitignore`.

---

## 📁 Estrutura do Projeto

```
campuspet/
├── assets/
│   └── images/               # Imagens do README e do projeto
├── src/
│   ├── domain/               # Tipos e interfaces de domínio (TypeScript)
│   │   ├── types/
│   │   │   ├── Pet.ts
│   │   │   ├── Usuario.ts
│   │   │   ├── Adocao.ts
│   │   │   └── Doacao.ts
│   ├── infrastructure/
│   │   └── firebase/         # Inicialização do Firebase
│   ├── repositories/
│   │   ├── interfaces/       # Contratos dos repositórios
│   │   └── implementations/ # Implementações Firebase (Repository Pattern)
│   │       ├── PetRepository.ts
│   │       ├── UsuarioRepository.ts
│   │       ├── AdocaoRepository.ts
│   │       └── DoacaoRepository.ts
│   ├── services/             # Lógica de negócio e casos de uso
│   ├── controllers/          # Handlers das rotas da API REST
│   ├── middlewares/          # Autenticação JWT, RBAC, rate limiting
│   └── webhooks/             # Endpoint de doações (HMAC-SHA256)
├── public/                   # Portal Público (front-end)
├── backoffice/               # Back-Office (front-end)
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

---

## 👥 Perfis de Usuário

| Perfil | Acesso | Responsabilidades |
|--------|--------|-------------------|
| **Gestor** | Total — todas as funcionalidades do back-office | Aprovação de alterações de Voluntários; controle financeiro; relatórios; gestão de contas da equipe; pareamento de Smart Tags; configuração do sistema |
| **Voluntário** | Parcial — operações sujeitas à aprovação do Gestor em ações críticas | Registro de tarefas diárias; reporte de ocorrências; inserção de dados clínicos e financeiros (pendentes de aprovação) |
| **Público Externo** | Somente Portal Público — sem autenticação | Busca de animais para adoção; visualização do dashboard de transparência; doações; consulta de legislação |

---

## 📄 Documentação

A documentação técnica completa do projeto está disponível nos seguintes artefatos:

| Documento | Versão | Descrição |
|-----------|--------|-----------|
| **SRS** — Software Requirements Specification | v3.0 (Abr. 2026) | 26 Requisitos Funcionais, 21 Requisitos Não Funcionais e 6 Regras de Negócio |
| **UCM** — Use Case Modeling | v3.0 (Abr. 2026) | 26 Casos de Uso detalhados com fluxos principal, alternativos e diagramas UML por domínio |

> Os documentos seguem os padrões **UML 2.x**, **IEEE 29148**, **IEEE 830** e **ISO/IEC 25010**.

---

## 👨‍💻 Integrantes

<div align="center">

| Nome | GitHub |
|------|--------|
| **Mateus Gomes Neri** | [@usuario](https://github.com/usuario) |
| **Flavio de Aguiar Xavier Filho** | [@usuario](https://github.com/usuario) |

</div>

---

<div align="center">

**CampusPet** · UERN · 2026  
*Digitalizando o cuidado, rastreando o afeto, prestando contas à comunidade.*

</div>
