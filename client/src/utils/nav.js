import {
  LayoutDashboard, Users, Package, ShoppingCart, FileText, Wallet,
  UserCog, BarChart3, Bell, Settings,
} from 'lucide-react'

// Cada item declara o "module" usado pela matriz RBAC.
export const navItems = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard', end: true },
  { to: '/app/clientes', label: 'Clientes', icon: Users, module: 'clientes' },
  { to: '/app/produtos', label: 'Produtos', icon: Package, module: 'produtos' },
  { to: '/app/vendas', label: 'Vendas', icon: ShoppingCart, module: 'vendas' },
  { to: '/app/orcamentos', label: 'Orçamentos', icon: FileText, module: 'orcamentos' },
  { to: '/app/financeiro', label: 'Financeiro', icon: Wallet, module: 'financeiro' },
  { to: '/app/usuarios', label: 'Usuários', icon: UserCog, module: 'usuarios' },
  { to: '/app/relatorios', label: 'Relatórios', icon: BarChart3, module: 'relatorios' },
  { to: '/app/notificacoes', label: 'Notificações', icon: Bell, module: 'dashboard' },
  { to: '/app/configuracoes', label: 'Configurações', icon: Settings, module: 'configuracoes' },
]