import { db, uid } from './db.js'
import { USE_API, default as api } from '../lib/api.js'

const delay = (ms = 240) => new Promise((r) => setTimeout(r, ms + Math.random() * 120))

// Cálculo centralizado de um pedido/orçamento (reaproveitado por vendas e orçamentos).
export const calcTotals = ({ items = [], discount = 0, freight = 0, taxRate = 0 }) => {
  const subtotal = items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.price) || 0), 0)
  const tax = (subtotal * (Number(taxRate) || 0)) / 100
  const total = Math.max(0, subtotal - (Number(discount) || 0) + (Number(freight) || 0) + tax)
  return { subtotal: round(subtotal), discount: round(Number(discount) || 0), freight: round(Number(freight) || 0), tax: round(tax), total: round(total) }
}

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100

export const salesService = {
  async list(params = {}) {
    if (USE_API) return (await api.get('/sales', { params })).data
    await delay()
    let items = [...db.get('sales')]
    if (params.status) items = items.filter((s) => s.status === params.status)
    if (params.search)
      items = items.filter((s) =>
        (s.number + '').toLowerCase().includes(params.search.toLowerCase()),
      )
    return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },
  async get(id) {
    if (USE_API) return (await api.get(`/sales/${id}`)).data
    await delay(100)
    return db.get('sales').find((s) => s.id === id)
  },
  async create(payload) {
    if (USE_API) return (await api.post('/sales', payload)).data
    await delay()
    const number = db.nextNumber('sale')
    const item = { id: uid('s'), number, status: 'pendente', createdAt: new Date().toISOString(), ...payload }
    const items = db.get('sales')
    items.push(item)
    db.set('sales', items)
    decrementStock(payload.items)
    return item
  },
  async update(id, payload) {
    if (USE_API) return (await api.put(`/sales/${id}`, payload)).data
    await delay()
    const items = db.get('sales')
    const idx = items.findIndex((s) => s.id === id)
    items[idx] = { ...items[idx], ...payload, id, updatedAt: new Date().toISOString() }
    db.set('sales', items)
    return items[idx]
  },
  async remove(id) {
    if (USE_API) return await api.delete(`/sales/${id}`)
    await delay()
    db.set('sales', db.get('sales').filter((s) => s.id !== id))
    return true
  },
}

// Ao converter orçamento em venda ou criar venda, dá baixa no estoque.
export const decrementStock = (items = []) => {
  const products = db.get('products')
  items.forEach((it) => {
    const p = products.find((pr) => pr.id === it.productId)
    if (p) p.stock = Math.max(0, (Number(p.stock) || 0) - (Number(it.qty) || 0))
  })
  db.set('products', products)
}