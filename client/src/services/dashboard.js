import { db } from './db.js'

const delay = (ms = 180) => new Promise((r) => setTimeout(r, ms))

export const dashboardService = {
  async stats() {
    await delay()
    const clients = db.get('clients')
    const products = db.get('products')
    const sales = db.get('sales')
    const budgets = db.get('budgets')
    const finance = db.get('finance')

    const now = new Date()
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const salesMonth = sales.filter((s) => new Date(s.createdAt) >= startMonth)
    const revenueMonth = salesMonth.filter((s) => s.status !== 'cancelado').reduce((s, x) => s + Number(x.total), 0)
    const despesasMonth = finance
      .filter((e) => e.type === 'despesa' && e.status === 'pago' && new Date(e.dueDate) >= startMonth)
      .reduce((s, e) => s + Number(e.amount), 0)

    const lowStock = products.filter((p) => Number(p.stock) <= Number(p.minStock))

    // Série de vendas dos últimos 6 meses
    const salesSeries = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const total = sales
        .filter((s) => {
          const sd = new Date(s.createdAt)
          return `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, '0')}` === key && s.status !== 'cancelado'
        })
        .reduce((sum, s) => sum + Number(s.total), 0)
      salesSeries.push({ key, label: d.toLocaleDateString('pt-BR', { month: 'short' }), value: Math.round(total) })
    }

    // Série financeira (receita vs despesa) dos últimos 6 meses
    const financeSeries = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const inMonth = (e) => {
        const ed = new Date(e.dueDate)
        return `${ed.getFullYear()}-${String(ed.getMonth() + 1).padStart(2, '0')}` === key && e.status === 'pago'
      }
      const receita = finance.filter((e) => e.type === 'receita' && inMonth(e)).reduce((s, e) => s + Number(e.amount), 0)
      const despesa = finance.filter((e) => e.type === 'despesa' && inMonth(e)).reduce((s, e) => s + Number(e.amount), 0)
      financeSeries.push({ key, label: d.toLocaleDateString('pt-BR', { month: 'short' }), receita: Math.round(receita), despesa: Math.round(despesa) })
    }

    return {
      totalClients: clients.length,
      totalProducts: products.length,
      salesMonth: salesMonth.length,
      revenue: revenueMonth,
      expenses: despesasMonth,
      profit: revenueMonth - despesasMonth,
      pendingOrders: sales.filter((s) => s.status === 'pendente').length,
      pendingBudgets: budgets.filter((b) => b.status === 'rascunho' || b.status === 'enviado').length,
      lowStock,
      salesSeries,
      financeSeries,
      latestSales: [...sales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
      latestClients: [...clients].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    }
  },
}