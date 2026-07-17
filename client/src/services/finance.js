import { db, uid } from './db.js'
import { USE_API, default as api } from '../lib/api.js'

const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms + Math.random() * 120))

export const financeService = {
  async list(params = {}) {
    if (USE_API) return (await api.get('/finance', { params })).data
    await delay()
    let items = [...db.get('finance')]
    if (params.type) items = items.filter((e) => e.type === params.type)
    if (params.status) items = items.filter((e) => e.status === params.status)
    if (params.categoryId) items = items.filter((e) => e.categoryId === params.categoryId)
    if (params.from) items = items.filter((e) => new Date(e.dueDate) >= new Date(params.from))
    if (params.to) items = items.filter((e) => new Date(e.dueDate) <= new Date(params.to))
    return items.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate))
  },
  async create(payload) {
    if (USE_API) return (await api.post('/finance', payload)).data
    await delay()
    const item = { id: uid('f'), status: 'pendente', paidAt: null, createdAt: new Date().toISOString(), ...payload }
    const items = db.get('finance')
    items.push(item)
    db.set('finance', items)
    return item
  },
  async update(id, payload) {
    if (USE_API) return (await api.put(`/finance/${id}`, payload)).data
    await delay()
    const items = db.get('finance')
    const idx = items.findIndex((e) => e.id === id)
    const paid = payload.status === 'pago'
    items[idx] = { ...items[idx], ...payload, id, paidAt: paid ? new Date().toISOString() : null }
    db.set('finance', items)
    return items[idx]
  },
  async remove(id) {
    if (USE_API) return await api.delete(`/finance/${id}`)
    await delay()
    db.set('finance', db.get('finance').filter((e) => e.id !== id))
    return true
  },
  // Saldo: soma receitas pagas - despesas pagas + pendentes (visão de caixa).
  summary() {
    const entries = db.get('finance')
    const paid = (type) => entries.filter((e) => e.type === type && e.status === 'pago').reduce((s, e) => s + Number(e.amount), 0)
    const pending = (type) => entries.filter((e) => e.type === type && e.status === 'pendente').reduce((s, e) => s + Number(e.amount), 0)
    const receitas = paid('receita')
    const despesas = paid('despesa')
    return {
      saldo: receitas - despesas,
      receitas,
      despesas,
      aReceber: pending('receita'),
      aPagar: pending('despesa'),
    }
  },
}