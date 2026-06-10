Design a complete back-office admin panel for CampusPet, an animal protection extension project from UERN (Universidade do Estado do Rio Grande do Norte), Natal, Brazil. This is a private area accessed only by Gestores (admins) and Voluntários (field operators).
Visual Identity:

Dark mode only. Background: slate-950 (#020617) and slate-900 (#0f172a)
Glassmorphism cards: bg-white/5, backdrop-blur-lg, border-white/10, shadow 0_8px_32px_rgba(0,0,0,0.2). No solid white borders.
Primary accent: blue-600 (#2563eb). Status colors: emerald-400 (approved/active), amber-400 (pending/warning), rose-400 (critical/rejected), purple-400 (info)
Typography: Inter, bold headings (700–800), muted body in slate-300/400
Layout: fixed left sidebar + top header + scrollable main content area


Layout Structure:
Sidebar (fixed left, ~220px wide):

Top: CampusPet logo + "Back-Office" label
Navigation groups with icons:

Visão Geral: Dashboard
Animais: Listagem, Prontuários, Adoção e Follow-up
Campo: Mapa, Pontos de Alimentação, Ocorrências
Financeiro: Doações, Despesas, Contas e Categorias
Administração: Voluntários, Aprovações, Conteúdo do Portal, Relatórios


Bottom: logged user avatar + name + "Sair" button
Active item highlighted with blue-600 left border and bg-white/5

Top Header (sticky):

Page title (dynamic)
Notification bell icon with amber badge counter
User role badge ("Gestor" in blue or "Voluntário" in slate)


Screens to design:
1. Dashboard Principal

4 KPI cards (glassmorphism): Animais Ativos, Pendências de Aprovação (amber), Ocorrências Abertas (rose), Arrecadação do Mês (emerald)
Pending approvals widget: list of items awaiting Gestor review, each row showing type (animal edit, castration status, donation), submitting volunteer name, time elapsed, and "Aprovar / Rejeitar" action buttons. Items pending over 72h highlighted with amber border warning.
Recent field occurrences widget: list with occurrence type, location, reporting volunteer, status badge (Aberta/Resolvida)
Quick actions row: "Cadastrar Animal", "Registrar Doação", "Nova Ocorrência", "Gerar Relatório"

2. Listagem de Animais

Top bar: search input + filter dropdowns (espécie, status, sexo) + "Cadastrar Animal" primary button
Table or card grid view toggle
Each row/card: animal photo thumbnail, name, species, sex, age group, current status badge (color-coded: emerald = Em cuidado, blue = Para Adoção, amber = Pendente, rose = Em tratamento grave, slate = Óbito), assigned Smart Tag indicator, action icons (Ver prontuário, Editar, Registrar óbito)
Status "Pendente" rows have amber left border glow

3. Prontuário Médico (animal detail page)

Header: animal photo, name, species, sex, age, current status badge, Smart Tag MAC if paired
Tabs: Saúde, Adoção, Despesas, Follow-up, Auditoria
Saúde tab: vaccine history table (name, date, next dose), castration status with approval workflow indicator, weight history chart (line chart), active treatments list
Adoção tab: current adoption status, adopter info (visible only to authenticated users), follow-up entries list
Despesas tab: expense table with category, value, date, registered by — total accumulated at bottom
Floating "Adicionar registro" button (blue, bottom right)

4. Aprovação de Pendências

Full page dedicated to pending items queue
Each item is a card showing: type label (e.g. "Edição de Animal", "Status de Castração"), animal name + photo, volunteer who submitted, submission timestamp, before/after data comparison side by side
Action row: "Aprovar" (emerald button) and "Rejeitar" (rose button, opens justification textarea modal, min 10 characters)
Empty state when queue is clear: friendly illustration + "Nenhuma pendência no momento"

5. Financeiro — Doações

Summary bar: Total Recebido (emerald), Total Pendente (amber), Estornos (rose)
Filterable table: date range picker, type filter (PIX, dinheiro, ração, outro), status filter (confirmada, pendente, estornada)
Each row: donor name anonymized ("Ana ***" or "Doador Anônimo"), amount, method, date, status badge, action menu (Confirmar, Estornar — estorno opens justification modal)
LGPD shield badge next to table title

6. Financeiro — Despesas

Top: "Nova Despesa" button + filters (animal, categoria, período)
Table: animal thumbnail + name, category badge, value, date, registered by, action (Ver detalhes)
Total by category summary cards below table

7. Gestão de Voluntários (Gestor only)

Table: volunteer name, email, status badge (Ativo/Inativo), last login date, actions (Editar, Desativar, Reenviar convite)
"Convidar Voluntário" button opens a modal with email input field and send button
Inactive volunteers shown with reduced opacity row

8. Mapa de Campo

Full-width interactive map (dark tile style)
Animal markers with Smart Tag location + last update timestamp tooltip
Feeding point markers differentiated by type (food/water) with color icons
Points without inspection in 24h highlighted with amber pulsing ring
Side panel: list of open occurrences with quick navigation to location


Key UX rules:

Voluntário role: action buttons that trigger approval workflow show amber "Enviar para aprovação" instead of direct "Salvar"
Gestor role: direct "Salvar" buttons in blue
All destructive actions (delete, óbito, estorno) require a confirmation modal
Empty states for all lists with friendly PT-BR messages
All dates in DD/MM/AAAA format, monetary values in R$
Loading skeletons for all data tables and charts
Fully responsive, optimized for desktop (1280px+) and tablet (768px+)