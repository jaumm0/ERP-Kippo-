import { db, uid } from './db.js'
import { USE_API, default as api } from '../lib/api.js'
import { salesService, decrementStock } from './sales.js'

const delay = (ms = 240) => new Promise((r) => setTimeout(r, ms + Math.random() * 120))

export const budgetStatus = {
  rascunho: { label: 'Rascunho', color: 'slate' },
  enviado: { label: 'Enviado', color: 'blue' },
  aprovado: { label: 'Aprovado', color: 'emerald' },
  recusado: { label: 'Recusado', color: 'red' },
  expirado: { label: 'Expirado', color: 'ink' },
}

export const budgetsService = {
  async list(params = {}) {
    if (USE_API) return (await api.get('/budgets', { params })).data
    await delay()
    let items = [...db.get('budgets')]
    if (params.status) items = items.filter((b) => b.status === params.status)
    return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },
  async get(id) {
    if (USE_API) return (await api.get(`/budgets/${id}`)).data
    await delay(100)
    return db.get('budgets').find((b) => b.id === id)
  },
  async create(payload) {
    if (USE_API) return (await api.post('/budgets', payload)).data
    await delay()
    const number = db.nextNumber('budget')
    const item = { id: uid('b'), number, status: 'rascunho', createdAt: new Date().toISOString(), ...payload }
    const items = db.get('budgets')
    items.push(item)
    db.set('budgets', items)
    return item
  },
  async update(id, payload) {
    if (USE_API) return (await api.put(`/budgets/${id}`, payload)).data
    await delay()
    const items = db.get('budgets')
    const idx = items.findIndex((b) => b.id === id)
    items[idx] = { ...items[idx], ...payload, id, updatedAt: new Date().toISOString() }
    db.set('budgets', items)
    return items[idx]
  },
  async duplicate(id) {
    if (USE_API) return (await api.post(`/budgets/${id}/duplicate`)).data
    await delay()
    const orig = db.get('budgets').find((b) => b.id === id)
    if (!orig) throw new Error('Orçamento não encontrado')
    const number = db.nextNumber('budget')
    const copy = { ...orig, id: uid('b'), number, status: 'rascunho', createdAt: new Date().toISOString() }
    const items = db.get('budgets')
    items.push(copy)
    db.set('budgets', items)
    return copy
  },
  async remove(id) {
    if (USE_API) return await api.delete(`/budgets/${id}`)
    await delay()
    db.set('budgets', db.get('budgets').filter((b) => b.id !== id))
    return true
  },
  // Converte orçamento em venda (cria pedido com status pendente e baixa estoque).
  async convertToSale(id) {
    if (USE_API) return (await api.post(`/budgets/${id}/convert`)).data
    await delay(300)
    const b = db.get('budgets').find((x) => x.id === id)
    if (!b) throw new Error('Orçamento não encontrado')
    const sale = await salesService.create({
      clientId: b.clientId,
      items: b.items,
      subtotal: b.subtotal,
      discount: b.discount,
      freight: b.freight,
      tax: b.tax,
      total: b.total,
      status: 'pendente',
      payment: 'Pix',
      userId: null,
      fromBudget: b.number,
    })
    // marca orçamento como aprovado
    const items = db.get('budgets')
    const idx = items.findIndex((x) => x.id === id)
    items[idx] = { ...items[idx], status: 'aprovado' }
    db.set('budgets', items)
    decrementStock(b.items)
    return sale
  },
}