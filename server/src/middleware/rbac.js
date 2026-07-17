// RBAC no back-end: matriz perfil×módulo×ação (espelha o front-end).
const MODULES = ['dashboard','clientes','produtos','vendas','orcamentos','financeiro','usuarios','relatorios','configuracoes']

const MATRIX = {
  admin: Object.fromEntries(MODULES.map((m) => [m, '*'])),
  gerente: { dashboard:'*', clientes:'*', produtos:['view','create','edit'], vendas:'*', orcamentos:'*', financeiro:'*', usuarios:['view'], relatorios:'*', configuracoes:['view'] },
  vendedor: { dashboard:['view'], clientes:['view','create','edit'], produtos:['view'], vendas:'*', orcamentos:'*', financeiro:['view'], usuarios:[], relatorios:['view'], configuracoes:['view'] },
  financeiro: { dashboard:['view'], clientes:['view'], produtos:['view'], vendas:['view'], orcamentos:['view'], financeiro:'*', usuarios:[], relatorios:'*', configuracoes:['view'] },
  estoque: { dashboard:['view'], clientes:['view'], produtos:'*', vendas:['view'], orcamentos:['view'], financeiro:['view'], usuarios:[], relatorios:['view'], configuracoes:['view'] },
}

const can = (role, module, action = 'view') => {
  const perms = MATRIX[role]?.[module]
  if (!perms) return false
  if (perms === '*') return true
  return perms.includes(action)
}

// requirePermission('clientes', 'create')
export const requirePermission = (module, action = 'view') => (req, res, next) => {
  if (can(req.user.role, module, action)) return next()
  return res.status(403).json({ message: 'Acesso negado para esta operação.' })
}