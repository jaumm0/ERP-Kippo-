# Kippo ERP

Sistema web (SaaS) para pequenas e médias empresas — gestão de **clientes, produtos, vendas, finanças e orçamentos** em um só lugar. Interface premium, dark mode, RBAC, animações com Framer Motion e gráficos.

> Monorepo: `client/` (React + Vite + Tailwind, JavaScript) e `server/` (Node + Express + JWT + Prisma + PostgreSQL).

## ✨ Funcionalidades

- **Login / Recuperação de senha** com JWT e "lembrar usuário"
- **Dashboard** premium: KPIs, gráfico de vendas, gráfico financeiro, últimas vendas, novos clientes e alertas de estoque baixo
- **Clientes**: CRUD, busca, filtros, paginação, exportar Excel/PDF/CSV
- **Produtos**: CRUD, categorias, controle de estoque mínimo, importar/exportar Excel, histórico de movimentações, fotos
- **Vendas**: pedidos com cliente + itens, cálculo automático (subtotal, desconto, frete, impostos, total), status e histórico
- **Orçamentos**: criar, editar, duplicar, **converter em venda**, gerar PDF e compartilhar
- **Financeiro**: fluxo de caixa, contas a pagar/receber, receitas/despesas, categorias, filtros por período, gráficos e saldo automático
- **Usuários**: CRUD com cargo, foto, status e último acesso
- **RBAC**: perfis Administrador, Gerente, Vendedor, Financeiro e Estoque — permissões por módulo (view/create/edit/delete)
- **Relatórios**: PDF, Excel e CSV com filtros por data
- **Notificações**: centro de notificações (estoque baixo, contas vencendo, novas vendas/clientes)
- **Pesquisa global** no topo (clientes, produtos, pedidos, usuários)
- **Configurações**: logo, dados da empresa, tema, idioma, moeda, backup/restore
- **Extras**: sidebar recolhível, breadcrumb, toasts, confirmação antes de excluir, loading skeleton, páginas 404 / acesso negado / manutenção, totalmente responsivo

## 🎨 Design

Paleta verde esmeralda (`#059669`), cinza escuro, branco e preto. **Sem roxo.** Dark mode, cantos arredondados, sombras suaves, bastante espaçamento e animações discretas.

## 🚀 Como rodar (modo demo — sem banco)

O front-end já é **totalmente funcional** com um mock em `localStorage` (dados de exemplo inclusos). Não precisa de back-end nem PostgreSQL.

```bash
cd client
npm install
npm run dev
```

Abra http://localhost:5173 e entre com uma conta de demonstração:

| Perfil       | E-mail                  | Senha      |
|--------------|-------------------------|------------|
| Admin        | admin@kippo.com         | kippo123   |
| Gerente      | gerente@kippo.com      | kippo123   |
| Vendedor     | vendedor@kippo.com     | kippo123   |
| Financeiro   | financeiro@kippo.com    | kippo123   |
| Estoque      | estoque@kippo.com       | kippo123   |

> Os botões de conta demo na tela de login preenchem as credenciais automaticamente.

## 🗄️ Modo completo (com back-end + PostgreSQL)

### 1. Banco de dados

Crie um banco PostgreSQL (local ou Supabase) e ajuste `server/.env`:

```bash
cp server/.env.example server/.env
# edite DATABASE_URL, JWT_SECRET, etc.
```

### 2. Back-end

```bash
cd server
npm install
npx prisma migrate dev --name init   # cria as tabelas
npm run seed                          # popula com dados de exemplo
npm run dev                           # API em http://localhost:4000
```

### 3. Ligar o front ao back-end

No `client/.env`:

```bash
cp client/.env.example client/.env
# defina VITE_USE_API=true
```

Reinicie o `npm run dev` do client. As chamadas `/api` passam a ser proxyadas para o Express (ver `vite.config.js`).

## 🧱 Arquitetura

```
client/src/
  components/   # UI kit reutilizável + Sidebar, Navbar, Breadcrumb, Search, StatCard, ChartCard
  pages/        # uma página por módulo
  layouts/      # AuthLayout (split-screen) e AppLayout (shell do app)
  context/      # AuthContext (JWT), ThemeContext (dark mode), ToastContext
  hooks/        # useDebounce, useCan (RBAC)
  services/     # camada de serviços: mock (localStorage) com fallback para a API real
  utils/        # format, permissions (RBAC), export (Excel/PDF/CSV), motion, charts, nav
  routes/       # ProtectedRoute + AppRoutes

server/src/
  config/       # env + Prisma client
  middleware/   # auth (JWT), rbac, error
  routes/       # auth + módulos (fábrica CRUD + rotas especializadas)
  utils/        # jwt
prisma/         # schema.prisma + seed.js
```

A camada de `services` abstrai a origem dos dados: cada serviço usa o mock (padrão) ou a API Express (quando `VITE_USE_API=true`), mantendo a **mesma assinatura** — os componentes não mudam ao trocar de mock para API real.

## 📦 Scripts

**Client**
- `npm run dev` — ambiente de desenvolvimento
- `npm run build` — build de produção
- `npm run preview` — pré-visualiza o build

**Server**
- `npm run dev` — API com auto-reload
- `npm run seed` — popula o banco
- `npm run prisma:migrate` — aplica migrations
- `npm run prisma:studio` — interface visual do Prisma

## 📝 Licença

Projeto de demonstração. Livre para uso e adaptação.