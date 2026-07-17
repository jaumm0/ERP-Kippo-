// Matriz RBAC: perfil -> { modulo: [actions] }
// actions: 'view' | 'create' | 'edit' | 'delete' | '*' (todas)
export const ROLES = {
  admin: { label: 'Administrador', color: 'emerald', description: 'Acesso total ao sistema.' },
  gerente: { label: 'Gerente', color: 'blue', description: 'Gestão operacional e financeira.' },
  vendedor: { label: 'Vendedor', color: 'amber', description: 'Foco em vendas, clientes e orçamentos.' },
  financeiro: { label: 'Financeiro', color: 'teal', description: 'Controle financeiro e relatórios.' },
  estoque: { label: 'Estoque', color: 'slate', description: 'Gestão de produtos e estoque.' },
}

export const MODULES = [
  'dashboard',
  'clientes',
  'produtos',
  'vendas',
  'orcamentos',
  'financeiro',
  'usuarios',
  'relatorios',
  'configuracoes',
]

export const PERMISSIONS_MATRIX = {
  admin: Object.fromEntries(MODULES.map((m) => [m, '*'])),
  gerente: {
    dashboard: '*',
    clientes: '*',
    produtos: ['view', 'create', 'edit'],
    vendas: '*',
    orcamentos: '*',
    financeiro: '*',
    usuarios: ['view'],
    relatorios: '*',
    configuracoes: ['view'],
  },
  vendedor: {
    dashboard: ['view'],
    clientes: ['view', 'create', 'edit'],
    produtos: ['view'],
    vendas: '*',
    orcamentos: '*',
    financeiro: ['view'],
    usuarios: [],
    relatorios: ['view'],
    configuracoes: ['view'],
  },
  financeiro: {
    dashboard: ['view'],
    clientes: ['view'],
    produtos: ['view'],
    vendas: ['view'],
    orcamentos: ['view'],
    financeiro: '*',
    usuarios: [],
    relatorios: '*',
    configuracoes: ['view'],
  },
  estoque: {
    dashboard: ['view'],
    clientes: ['view'],
    produtos: '*',
    vendas: ['view'],
    orcamentos: ['view'],
    financeiro: ['view'],
    usuarios: [],
    relatorios: ['view'],
    configuracoes: ['view'],
  },
}

export const can = (role, module, action = 'view') => {
  const perms = PERMISSIONS_MATRIX[role]?.[module]
  if (!perms) return false
  if (perms === '*') return true
  return perms.includes(action)
}

export const canAny = (role, module) => {
  const perms = PERMISSIONS_MATRIX[role]?.[module]
  if (!perms) return false
  return perms === '*' || perms.length > 0
}

export const roleLabel = (role) => ROLES[role]?.label || role
export const roleColor = (role) => ROLES[role]?.color || 'slate'