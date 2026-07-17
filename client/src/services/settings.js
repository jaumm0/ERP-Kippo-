import { db } from './db.js'
import { USE_API, default as api } from '../lib/api.js'

const delay = (ms = 180) => new Promise((r) => setTimeout(r, ms))

export const settingsService = {
  async get() {
    if (USE_API) return (await api.get('/settings')).data
    await delay()
    return db.get('settings')
  },
  async update(payload) {
    if (USE_API) return (await api.put('/settings', payload)).data
    await delay()
    db.set('settings', { ...db.get('settings'), ...payload })
    return db.get('settings')
  },
  // Backup do mock: baixa um JSON com todos os dados.
  async backup() {
    const data = db.all()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kippo-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    return true
  },
  restore(json) {
    const data = JSON.parse(json)
    Object.keys(data).forEach((k) => db.set(k, data[k]))
    return true
  },
  resetDemo() {
    db.reset()
    return true
  },
}