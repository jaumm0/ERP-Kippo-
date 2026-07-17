import { db } from './db.js'

export const globalSearch = (query) => {
  const q = String(query || '').toLowerCase().trim()
  if (!q) return { clients: [], products: [], sales: [], users: [] }
  const match = (str) => String(str || '').toLowerCase().includes(q)

  const clients = db
    .get('clients')
    .filter((c) => match(c.name) || match(c.email) || match(c.doc))
    .slice(0, 5)
    .map((c) => ({ id: c.id, label: c.name, sub: c.email, to: `/app/clientes` }))

  const products = db
    .get('products')
    .filter((p) => match(p.name) || match(p.code) || match(p.sku))
    .slice(0, 5)
    .map((p) => ({ id: p.id, label: p.name, sub: p.sku, to: `/app/produtos` }))

  const sales = db
    .get('sales')
    .filter((s) => match(s.number))
    .slice(0, 5)
    .map((s) => ({ id: s.id, label: s.number, sub: s.status, to: `/app/vendas` }))

  const users = db
    .get('users')
    .filter((u) => match(u.name) || match(u.email))
    .slice(0, 5)
    .map((u) => ({ id: u.id, label: u.name, sub: u.email, to: `/app/usuarios` }))

  return { clients, products, sales, users }
}