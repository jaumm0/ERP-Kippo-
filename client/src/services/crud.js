import { db, uid } from './db.js'
import { USE_API, default as api } from '../lib/api.js'

// Simula latência de rede para o mock parecer real.
const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms + Math.random() * 120))

// Fábrica de CRUD genérico operando sobre uma coleção do mock.
export const makeService = (collection, idPrefix, { apiResource } = {}) => {
  const list = async (params = {}) => {
    if (USE_API && apiResource) {
      const { data } = await api.get(`/${apiResource}`, { params })
      return data
    }
    await delay()
    let items = [...db.get(collection)]
    // filtros simples via query params (search, status, etc.)
    Object.entries(params).forEach(([k, v]) => {
      if (v == null || v === '' || k === 'page' || k === 'perPage') return
      items = items.filter((it) =>
        String(it[k] ?? '')
          .toLowerCase()
          .includes(String(v).toLowerCase()),
      )
    })
    return items
  }

  const get = async (id) => {
    if (USE_API && apiResource) {
      const { data } = await api.get(`/${apiResource}/${id}`)
      return data
    }
    await delay(120)
    return db.get(collection).find((it) => it.id === id) || null
  }

  const create = async (payload) => {
    if (USE_API && apiResource) {
      const { data } = await api.post(`/${apiResource}`, payload)
      return data
    }
    await delay()
    const item = { id: uid(idPrefix), ...payload, createdAt: new Date().toISOString() }
    const items = db.get(collection)
    items.push(item)
    db.set(collection, items)
    return item
  }

  const update = async (id, payload) => {
    if (USE_API && apiResource) {
      const { data } = await api.put(`/${apiResource}/${id}`, payload)
      return data
    }
    await delay()
    const items = db.get(collection)
    const idx = items.findIndex((it) => it.id === id)
    if (idx === -1) throw new Error('Registro não encontrado')
    items[idx] = { ...items[idx], ...payload, id, updatedAt: new Date().toISOString() }
    db.set(collection, items)
    return items[idx]
  }

  const remove = async (id) => {
    if (USE_API && apiResource) {
      await api.delete(`/${apiResource}/${id}`)
      return true
    }
    await delay()
    const items = db.get(collection).filter((it) => it.id !== id)
    db.set(collection, items)
    return true
  }

  return { list, get, create, update, remove }
}