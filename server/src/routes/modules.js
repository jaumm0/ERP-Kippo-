import { Router } from 'express'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { makeResource } from './resource.js'
import { prisma } from '../config/db.js'

// Helper: monta um router CRUD protegido por auth + RBAC por verbo.
const protectedResource = ({ model, module, searchable }) => {
  const crud = makeResource({ model, module, searchable })
  const router = Router()
  router.use(auth)
  router.get('/', requirePermission(module, 'view'), crud)
  router.get('/:id', requirePermission(module, 'view'), crud)
  router.post('/', requirePermission(module, 'create'), crud)
  router.put('/:id', requirePermission(module, 'edit'), crud)
  router.delete('/:id', requirePermission(module, 'delete'), crud)
  return router
}

export const clientsRouter = protectedResource({ model: 'client', module: 'clientes', searchable: ['name', 'email', 'doc', 'city'] })
export const productsRouter = protectedResource({ model: 'product', module: 'produtos', searchable: ['name', 'sku', 'code', 'barcode'] })
export const usersRouter = protectedResource({ model: 'user', module: 'usuarios', searchable: ['name', 'email'] })

// Vendas: CRUD + alteração de status.
export const salesRouter = Router()
salesRouter.use(auth)
salesRouter.get('/', requirePermission('vendas', 'view'), async (req, res, next) => {
  try { res.json(await prisma.sale.findMany({ orderBy: { createdAt: 'desc' } })) } catch (e) { next(e) }
})
salesRouter.post('/', requirePermission('vendas', 'create'), async (req, res, next) => {
  try {
    const year = new Date().getFullYear()
    const count = await prisma.sale.count()
    const number = `PV-${year}-${String(count + 1).padStart(3, '0')}`
    const sale = await prisma.sale.create({ data: { ...req.body, number, userId: req.user.id } })
    // baixa de estoque
    for (const it of req.body.items || []) {
      await prisma.product.update({ where: { id: it.productId }, data: { stock: { decrement: Number(it.qty) } } })
    }
    res.status(201).json(sale)
  } catch (e) { next(e) }
})
salesRouter.put('/:id', requirePermission('vendas', 'edit'), async (req, res, next) => {
  try { res.json(await prisma.sale.update({ where: { id: req.params.id }, data: req.body })) } catch (e) { next(e) }
})
salesRouter.delete('/:id', requirePermission('vendas', 'delete'), async (req, res, next) => {
  try { await prisma.sale.delete({ where: { id: req.params.id } }); res.status(204).end() } catch (e) { next(e) }
})

// Orçamentos: CRUD + duplicar + converter em venda.
export const budgetsRouter = Router()
budgetsRouter.use(auth)
budgetsRouter.get('/', requirePermission('orcamentos', 'view'), async (req, res, next) => {
  try { res.json(await prisma.budget.findMany({ orderBy: { createdAt: 'desc' } })) } catch (e) { next(e) }
})
budgetsRouter.post('/', requirePermission('orcamentos', 'create'), async (req, res, next) => {
  try {
    const year = new Date().getFullYear()
    const count = await prisma.budget.count()
    const number = `OR-${year}-${String(count + 1).padStart(3, '0')}`
    const budget = await prisma.budget.create({ data: { ...req.body, number, userId: req.user.id } })
    res.status(201).json(budget)
  } catch (e) { next(e) }
})
budgetsRouter.put('/:id', requirePermission('orcamentos', 'edit'), async (req, res, next) => {
  try { res.json(await prisma.budget.update({ where: { id: req.params.id }, data: req.body })) } catch (e) { next(e) }
})
budgetsRouter.delete('/:id', requirePermission('orcamentos', 'delete'), async (req, res, next) => {
  try { await prisma.budget.delete({ where: { id: req.params.id } }); res.status(204).end() } catch (e) { next(e) }
})
budgetsRouter.post('/:id/duplicate', requirePermission('orcamentos', 'create'), async (req, res, next) => {
  try {
    const orig = await prisma.budget.findUnique({ where: { id: req.params.id } })
    if (!orig) return res.status(404).json({ message: 'Não encontrado.' })
    const year = new Date().getFullYear()
    const count = await prisma.budget.count()
    const number = `OR-${year}-${String(count + 1).padStart(3, '0')}`
    const copy = await prisma.budget.create({ data: { ...orig, id: undefined, number, status: 'rascunho', userId: req.user.id } })
    res.status(201).json(copy)
  } catch (e) { next(e) }
})
budgetsRouter.post('/:id/convert', requirePermission('vendas', 'create'), async (req, res, next) => {
  try {
    const b = await prisma.budget.findUnique({ where: { id: req.params.id } })
    if (!b) return res.status(404).json({ message: 'Não encontrado.' })
    const year = new Date().getFullYear()
    const count = await prisma.sale.count()
    const number = `PV-${year}-${String(count + 1).padStart(3, '0')}`
    const sale = await prisma.sale.create({ data: { number, clientId: b.clientId, clientName: b.clientName, items: b.items, subtotal: b.subtotal, discount: b.discount, freight: b.freight, tax: b.tax, total: b.total, status: 'pendente', payment: 'Pix', userId: req.user.id } })
    await prisma.budget.update({ where: { id: b.id }, data: { status: 'aprovado' } })
    for (const it of b.items || []) {
      await prisma.product.update({ where: { id: it.productId }, data: { stock: { decrement: Number(it.qty) } } })
    }
    res.status(201).json(sale)
  } catch (e) { next(e) }
})

// Financeiro: lançamentos + categorias + resumo.
export const financeRouter = Router()
financeRouter.use(auth)
financeRouter.get('/', requirePermission('financeiro', 'view'), async (req, res, next) => {
  try {
    const { type, status, from, to } = req.query
    const where = {}
    if (type) where.type = type
    if (status) where.status = status
    if (from || to) where.dueDate = { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) }
    res.json(await prisma.financeEntry.findMany({ where, orderBy: { dueDate: 'desc' } }))
  } catch (e) { next(e) }
})
financeRouter.post('/', requirePermission('financeiro', 'create'), async (req, res, next) => {
  try { res.status(201).json(await prisma.financeEntry.create({ data: req.body })) } catch (e) { next(e) }
})
financeRouter.put('/:id', requirePermission('financeiro', 'edit'), async (req, res, next) => {
  try { res.json(await prisma.financeEntry.update({ where: { id: req.params.id }, data: req.body })) } catch (e) { next(e) }
})
financeRouter.delete('/:id', requirePermission('financeiro', 'delete'), async (req, res, next) => {
  try { await prisma.financeEntry.delete({ where: { id: req.params.id } }); res.status(204).end() } catch (e) { next(e) }
})
financeRouter.get('/summary', requirePermission('financeiro', 'view'), async (req, res, next) => {
  try {
    const paid = async (type) => (await prisma.financeEntry.aggregate({ where: { type, status: 'pago' }, _sum: { amount: true } }))._sum.amount || 0
    const pend = async (type) => (await prisma.financeEntry.aggregate({ where: { type, status: 'pendente' }, _sum: { amount: true } }))._sum.amount || 0
    const receitas = await paid('receita')
    const despesas = await paid('despesa')
    res.json({ saldo: receitas - despesas, receitas, despesas, aReceber: await pend('receita'), aPagar: await pend('despesa') })
  } catch (e) { next(e) }
})
financeRouter.get('/categories', requirePermission('financeiro', 'view'), async (req, res, next) => {
  try { res.json(await prisma.financeCategory.findMany()) } catch (e) { next(e) }
})

// Notificações.
export const notificationsRouter = Router()
notificationsRouter.use(auth)
notificationsRouter.get('/', async (req, res, next) => {
  try { res.json(await prisma.notification.findMany({ orderBy: { createdAt: 'desc' } })) } catch (e) { next(e) }
})
notificationsRouter.patch('/:id/read', async (req, res, next) => {
  try { res.json(await prisma.notification.update({ where: { id: req.params.id }, data: { read: true } })) } catch (e) { next(e) }
})
notificationsRouter.post('/read-all', async (req, res, next) => {
  try { await prisma.notification.updateMany({ data: { read: true } }); res.json({ ok: true }) } catch (e) { next(e) }
})
notificationsRouter.delete('/:id', async (req, res, next) => {
  try { await prisma.notification.delete({ where: { id: req.params.id } }); res.status(204).end() } catch (e) { next(e) }
})

// Configurações (singleton).
export const settingsRouter = Router()
settingsRouter.use(auth)
settingsRouter.get('/', requirePermission('configuracoes', 'view'), async (req, res, next) => {
  try {
    const s = await prisma.setting.findFirst()
    res.json(s?.data || {})
  } catch (e) { next(e) }
})
settingsRouter.put('/', requirePermission('configuracoes', 'edit'), async (req, res, next) => {
  try {
    const existing = await prisma.setting.findFirst()
    const data = req.body
    if (existing) res.json(await prisma.setting.update({ where: { id: existing.id }, data: { data } }))
    else res.status(201).json(await prisma.setting.create({ data: { data } }))
  } catch (e) { next(e) }
})

// Relatórios (apenas leitura agregada).
export const reportsRouter = Router()
reportsRouter.use(auth)
reportsRouter.get('/:source', requirePermission('relatorios', 'view'), async (req, res, next) => {
  try {
    const map = { clientes: 'client', produtos: 'product', vendas: 'sale', financeiro: 'financeEntry' }
    const model = map[req.params.source]
    if (!model) return res.status(400).json({ message: 'Fonte inválida.' })
    res.json(await prisma[model].findMany({ orderBy: { createdAt: 'desc' } }))
  } catch (e) { next(e) }
})