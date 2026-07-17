// Store mock persistido em localStorage. Carrega o seed na primeira execução.
import * as seed from './seed.js'

const KEY = 'kippo_erp_db_v1'

const buildInitial = () => ({
  users: seed.seedUsers,
  clients: seed.seedClients,
  products: seed.seedProducts,
  categories: seed.seedCategories,
  sales: seed.seedSales,
  budgets: seed.seedBudgets,
  finance: seed.seedFinance,
  financeCategories: seed.seedFinanceCategories,
  notifications: seed.seedNotifications,
  settings: seed.seedSettings,
  counters: { sale: 6, budget: 3 },
})

let cache = null

const load = () => {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      cache = JSON.parse(raw)
      return cache
    }
  } catch (e) {
    console.warn('Falha ao ler localStorage, recriando base.', e)
  }
  cache = buildInitial()
  persist()
  return cache
}

const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache))
  } catch (e) {
    console.warn('Falha ao persistir localStorage.', e)
  }
}

export const db = {
  get(collection) {
    return load()[collection] ?? []
  },
  set(collection, value) {
    const state = load()
    state[collection] = value
    persist()
  },
  all() {
    return load()
  },
  reset() {
    cache = buildInitial()
    persist()
    return cache
  },
  nextNumber(type) {
    const state = load()
    const n = (state.counters[type] || 0) + 1
    state.counters[type] = n
    persist()
    const year = new Date().getFullYear()
    const prefix = type === 'sale' ? 'PV' : 'OR'
    return `${prefix}-${year}-${String(n).padStart(3, '0')}`
  },
}

export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`