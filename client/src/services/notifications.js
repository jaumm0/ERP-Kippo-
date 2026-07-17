import { db, uid } from './db.js'
import { USE_API, default as api } from '../lib/api.js'

const delay = (ms = 160) => new Promise((r) => setTimeout(r, ms))

export const notificationsService = {
  async list() {
    if (USE_API) return (await api.get('/notifications')).data
    await delay()
    return [...db.get('notifications')].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },
  async markRead(id) {
    if (USE_API) return (await api.patch(`/notifications/${id}/read`)).data
    await delay(80)
    const items = db.get('notifications')
    const idx = items.findIndex((n) => n.id === id)
    if (idx >= 0) items[idx] = { ...items[idx], read: true }
    db.set('notifications', items)
    return items[idx]
  },
  async markAllRead() {
    if (USE_API) return (await api.post('/notifications/read-all')).data
    await delay(80)
    db.set('notifications', db.get('notifications').map((n) => ({ ...n, read: true })))
    return true
  },
  async remove(id) {
    if (USE_API) return await api.delete(`/notifications/${id}`)
    await delay(80)
    db.set('notifications', db.get('notifications').filter((n) => n.id !== id))
    return true
  },
  async push(payload) {
    const items = db.get('notifications')
    const item = { id: uid('n'), read: false, createdAt: new Date().toISOString(), ...payload }
    items.unshift(item)
    db.set('notifications', items)
    return item
  },
}